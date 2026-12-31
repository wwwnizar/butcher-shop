import { Form } from 'react-router'
import { Button } from '../ui/Button.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './LoginForm.module.css'

type Props = { error?: string | undefined; isPending: boolean }

export function LoginForm({ error, isPending }: Props) {
  return (
    <Form method="post" replace className={styles.form}>
      <TextField label="E-mail" name="email" type="email" autoComplete="username" maxLength={254} required />
      <TextField label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
      {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
      <Button type="submit" isPending={isPending}>
        {isPending ? 'Connexion…' : 'Se connecter'}
      </Button>
    </Form>
  )
}
