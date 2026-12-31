import { randomUUID } from 'node:crypto'
import * as products from '../repositories/products.repository.ts'
import { deleteUserSessions } from '../repositories/sessions.repository.ts'
import { createArea, listAreas, readSettings, saveSettings } from '../repositories/settings.repository.ts'
import { addStock, recordMovement } from '../repositories/stock.repository.ts'
import { runInTransaction } from '../repositories/transaction.ts'
import { findUserByEmail, saveDemoUser } from '../repositories/users.repository.ts'
import { hashPassword, isPasswordCorrect } from './passwords.ts'

/** Meant to be public: the login pages show them, so anyone can try the site. */
const ACCOUNTS = {
  admin: { name: 'Admin de démonstration', email: 'admin@demo.test', password: 'admin1234', phone: null },
  customer: {
    name: 'Client de démonstration',
    email: 'customer@demo.test',
    password: 'customer1234',
    phone: '0600000000',
  },
}

const isDemo = () => process.env.DEMO_ACCOUNTS === 'true'

/** Null when this is not a demo. */
export function getDemoAccounts() {
  if (!isDemo()) return null
  const { admin, customer } = ACCOUNTS
  return {
    admin: { email: admin.email, password: admin.password },
    customer: { email: customer.email, password: customer.password },
  }
}

/** Runs when the server starts. Turning the demo off also closes its accounts. */
export async function prepareDemo() {
  if (!isDemo()) {
    await closeAccount(ACCOUNTS.admin)
    await closeAccount(ACCOUNTS.customer)
    return
  }
  const adminId = await openAccount('admin')
  await openAccount('customer')
  if ((await products.listProducts()).length === 0) await addCatalog(adminId)
  if ((await listAreas()).length === 0) {
    for (const name of ['Paris 11e', 'Paris 15e', 'Boulogne-Billancourt', 'Montreuil', 'Vincennes']) await createArea(name)
  }
  if ((await readSettings()).deliveryFeePiasters === null) {
    await saveSettings({ deliveryFeePiasters: 500, contactPhone: null, ordersOpen: true })
  }
}

async function openAccount(role: 'admin' | 'customer') {
  const { password, ...account } = ACCOUNTS[role]
  const user = await findUserByEmail(account.email)
  if (user && (await isPasswordCorrect(password, user.passwordHash))) return user.id
  return (await saveDemoUser({ ...account, role, passwordHash: await hashPassword(password) })).id
}

async function closeAccount({ email, password }: { email: string; password: string }) {
  const user = await findUserByEmail(email)
  if (!user || !(await isPasswordCorrect(password, user.passwordHash))) return
  const { name, phone } = user
  const passwordHash = await hashPassword(randomUUID())
  await runInTransaction(async (tx) => {
    await saveDemoUser({ name, email, phone, role: 'customer', passwordHash }, tx)
    await deleteUserSessions(user.id, tx)
  })
}

/** [category, variant, euros per kilo, kilos in stock, description] */
const CATALOG: [string, string, number, number, string][] = [
  ['Charolais', 'Haché', 16, 25, 'Haché frais dans la cuisse, peu gras. Idéal pour les boulettes et la bolognaise.'],
  ['Charolais', 'Cubes', 19, 18, 'Cubes tendres pour les brochettes et les sautés aux légumes.'],
  ['Charolais', 'À mijoter', 18, 12, 'Morceaux parés et découpés, prêts pour la cocotte.'],
  ['Charolais', 'Steak', 28, 9, 'Tranches épaisses taillées dans le faux-filet.'],
  ['Angus', 'Haché', 22, 15, 'Haché d’Angus pour les burgers, 20 % de matière grasse.'],
  ['Angus', 'Steak', 45, 8, 'Entrecôte bien persillée, 3 cm d’épaisseur.'],
  ['Angus', 'Émincé', 38, 6, 'Fines lamelles pour le bœuf Stroganoff et les poêlées.'],
  ['Wagyu', 'Steak', 140, 3, 'Très persillé, au goût beurré. 250 g suffisent pour une personne.'],
  ['Wagyu', 'Haché', 60, 0, 'Pour le burger le plus fondant que vous puissiez préparer.'],
]

async function addCatalog(adminId: number) {
  const names = (index: 0 | 1) => [...new Set(CATALOG.map((row) => row[index]))]
  const categories = new Map<string, number>()
  const variants = new Map<string, number>()
  for (const [sortOrder, name] of names(0).entries()) {
    categories.set(name, await products.findOrCreateCategory({ name, sortOrder }))
  }
  for (const [sortOrder, name] of names(1).entries()) {
    variants.set(name, await products.findOrCreateVariant({ name, sortOrder }))
  }
  for (const [category, variant, euros, kilos, description] of CATALOG) {
    const productId = await products.createProduct({
      categoryId: categories.get(category) ?? 0,
      variantId: variants.get(variant) ?? 0,
      description,
      pricePerKgPiasters: euros * 100,
    })
    const changeGrams = kilos * 1000
    if (changeGrams === 0) continue
    await runInTransaction(async (tx) => {
      await addStock(productId, changeGrams, tx)
      await recordMovement({ productId, userId: adminId, changeGrams, reason: 'restock' }, tx)
    })
  }
}
