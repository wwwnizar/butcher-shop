import { parseArgs } from 'node:util'
import { db } from '../data/db.ts'
import { AppError } from '../errors.ts'
import { createAdmin } from '../services/auth.service.ts'
import { readSecret } from './read-secret.ts'

// Creates an admin. For an existing email it sets the new password, makes the account an
// admin and logs it out everywhere.
//   node src/scripts/create-admin.ts --name "..." --email "..."

const { values } = parseArgs({ options: { name: { type: 'string' }, email: { type: 'string' } } })

try {
  if (!values.name || !values.email) {
    throw new AppError('INVALID_REQUEST', 'Indiquez --name et --email.')
  }
  const password = await readSecret('Mot de passe : ')
  if ((await readSecret('Confirmez le mot de passe : ')) !== password) {
    throw new AppError('INVALID_REQUEST', 'Les deux mots de passe sont différents.')
  }
  await createAdmin({ name: values.name, email: values.email, password })
  console.log('C’est fait : vous pouvez vous connecter à l’administration avec ce compte.')
} catch (error) {
  if (!(error instanceof AppError)) throw error
  console.error(error.message)
  process.exitCode = 1
} finally {
  await db.close()
}
