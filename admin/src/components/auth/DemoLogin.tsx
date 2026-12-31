import { Form } from 'react-router'
import { Button } from '../ui/Button.tsx'
import styles from './DemoLogin.module.css'

type Props = { account: { email: string; password: string }; isPending: boolean }

/** Shows the public account of the demo, and logs in with it in one press. */
export function DemoLogin({ account, isPending }: Props) {
  return (
    <Form method="post" replace className={styles.demo}>
      <h2 className={styles.title}>Compte de démonstration</h2>
      <dl className={styles.details}>
        <dt>E-mail</dt>
        <dd>
          {account.email}
        </dd>
        <dt>Mot de passe</dt>
        <dd>
          {account.password}
        </dd>
      </dl>
      <input type="hidden" name="email" value={account.email} />
      <input type="hidden" name="password" value={account.password} />
      <Button type="submit" variant="secondary" isPending={isPending}>
        Utiliser le compte de démonstration
      </Button>
    </Form>
  )
}
