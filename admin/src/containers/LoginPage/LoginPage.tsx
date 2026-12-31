import { useActionData, useLoaderData, useNavigation } from 'react-router'
import { DemoLogin } from '../../components/auth/DemoLogin.tsx'
import { LoginForm } from '../../components/auth/LoginForm.tsx'
import type { loginAction, loginLoader } from './LoginPage.data.ts'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const { demoAccount } = useLoaderData<typeof loginLoader>()
  const result = useActionData<typeof loginAction>()
  const { state } = useNavigation()

  return (
    <main className={styles.page}>
      <title>Connexion | Kilo et Quart</title>
      <div className={styles.card}>
        <h1 className={styles.title}>Kilo et Quart</h1>
        <p className={styles.subtitle}>Administration de la boutique</p>
        {demoAccount && <DemoLogin account={demoAccount} isPending={state !== 'idle'} />}
        <LoginForm error={result?.error} isPending={state !== 'idle'} />
      </div>
    </main>
  )
}
