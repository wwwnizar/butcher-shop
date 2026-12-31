import { createHash, randomBytes } from 'node:crypto'
import { AppError } from '../errors.ts'
import { isDuplicate } from '../repositories/constraint-errors.ts'
import {
  createSession,
  deleteExpiredSessions,
  deleteSession,
  deleteUserSessions,
  findSessionUser,
} from '../repositories/sessions.repository.ts'
import { runInTransaction, type Transaction } from '../repositories/transaction.ts'
import {
  createCustomer,
  findUserByEmail,
  lockUserWithPassword,
  saveAdmin,
} from '../repositories/users.repository.ts'
import { AttemptLimiter, visitorKey } from './attempt-limiter.ts'
import { isEmail, normalizeEmail } from './emails.ts'
import { parseMobile } from './phone.ts'
import { hashPassword, isPasswordCorrect } from './passwords.ts'

export type App = 'store' | 'admin'
export type CurrentUser = {
  id: number
  name: string
  email: string
  phone: string | null
  isAdmin: boolean
}

export const SESSION_MS = 30 * 24 * 60 * 60 * 1000

const wrongPasswords = new AttemptLimiter(10, 15 * 60 * 1000)
/** High, because mobile networks give many customers the same address. */
const registrationAttempts = new AttemptLimiter(20, 60 * 60 * 1000)

export async function logIn(input: { email: string; password: string; app: App; ip: string }) {
  const email = normalizeEmail(input.email)

  // Counted before the slow password check, so parallel requests cannot get past the limit.
  const attemptKey = `${visitorKey(input.ip)} ${email}`
  if (!wrongPasswords.tryAttempt(attemptKey)) {
    throw new AppError('TOO_MANY_ATTEMPTS', 'Trop de tentatives incorrectes. Réessayez dans un quart d’heure.')
  }

  const user = isEmail(email) ? await findUserByEmail(email) : null
  if (!(await isPasswordCorrect(input.password, user?.passwordHash)) || !user) throw wrongCredentials()
  wrongPasswords.reset(attemptKey)

  if (input.app === 'admin' && user.role !== 'admin') {
    throw new AppError('NOT_ALLOWED', 'Ce compte n’a pas accès à l’administration.')
  }

  const token = await runInTransaction(async (tx) => {
    // The password may have been changed while it was being checked.
    if (!(await lockUserWithPassword(user.id, user.passwordHash, tx))) throw wrongCredentials()
    return openSession(user.id, tx)
  })
  return { user: toCurrentUser(user), token }
}

export async function logOut(token: string) {
  await deleteSession(hashToken(token))
}

export async function findCurrentUser(token: string): Promise<CurrentUser | null> {
  const user = await findSessionUser(hashToken(token), new Date())
  return user && toCurrentUser(user)
}

/** Also how an admin who forgot the password gets in again. */
/** Creates a customer's account and logs them in. */
export async function registerCustomer(input: {
  name: string
  email: string
  phone: string
  password: string
  ip: string
}) {
  const { name, email } = checkNameAndEmail(input)
  const phone = parseMobile(input.phone)
  if (!registrationAttempts.tryAttempt(visitorKey(input.ip))) {
    throw new AppError('TOO_MANY_ATTEMPTS', 'Trop de comptes ont été créés depuis cette connexion. Réessayez dans une heure.')
  }
  const passwordHash = await hashPassword(input.password)
  try {
    const user = await createCustomer({ name, email, phone, passwordHash })
    const token = await runInTransaction((tx) => openSession(user.id, tx))
    return { user: toCurrentUser(user), token }
  } catch (error) {
    if (isDuplicate(error)) {
      throw new AppError('ALREADY_EXISTS', 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous.')
    }
    throw error
  }
}

export async function createAdmin(input: { name: string; email: string; password: string }) {
  const { name, email } = checkNameAndEmail(input)
  const passwordHash = await hashPassword(input.password)

  await runInTransaction(async (tx) => {
    const admin = await saveAdmin({ name, email, passwordHash }, tx)
    await deleteUserSessions(admin.id, tx)
  })
}

function checkNameAndEmail(input: { name: string; email: string }) {
  const name = input.name.trim()
  const email = normalizeEmail(input.email)
  if (!name) throw new AppError('INVALID_REQUEST', 'Saisissez le nom.')
  if (!isEmail(email)) throw new AppError('INVALID_REQUEST', 'L’adresse e-mail n’est pas valide.')
  return { name, email }
}

function wrongCredentials() {
  return new AppError('INVALID_CREDENTIALS', 'Adresse e-mail ou mot de passe incorrect.')
}

async function openSession(userId: number, tx: Transaction) {
  const now = Date.now()
  await deleteExpiredSessions(new Date(now), tx)
  const token = randomBytes(32).toString('base64url')
  await createSession(
    { tokenHash: hashToken(token), userId, expiresAt: new Date(now + SESSION_MS) },
    tx,
  )
  return token
}

/** The token is random and long, so a fast hash is enough. */
function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function toCurrentUser(user: {
  id: number
  name: string
  email: string
  phone: string | null
  role: string
}): CurrentUser {
  const { id, name, email, phone, role } = user
  return { id, name, email, phone, isAdmin: role === 'admin' }
}
