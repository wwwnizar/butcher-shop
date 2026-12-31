import { Link, useActionData, useLocation, useNavigation } from 'react-router'
import { RegisterForm } from '../../components/auth/RegisterForm.tsx'
import type { registerAction } from './LoginPage.data.ts'
import styles from './LoginPage.module.css'

export function RegisterPage() {
  const result = useActionData<typeof registerAction>()
  const { state } = useNavigation()
  const { search } = useLocation()

  return (
    <div className={styles.card}>
      <title>Créer un compte | Kilo et Quart</title>
      <h1>Créer un compte</h1>
      <RegisterForm error={result?.error} isPending={state !== 'idle'} />
      <p>
        Vous avez déjà un compte&nbsp;?{' '}
        <Link to={`/login${search}`} className={styles.link}>
          Se connecter
        </Link>
      </p>
    </div>
  )
}
