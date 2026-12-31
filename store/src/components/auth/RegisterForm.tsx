import { Form } from 'react-router'
import { Button } from '../ui/Button.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './LoginForm.module.css'

type Props = { error?: string | undefined; isPending: boolean }

export function RegisterForm({ error, isPending }: Props) {
  return (
    <Form method="post" replace className={styles.form}>
      <TextField label="Nom" name="name" autoComplete="name" maxLength={100} required />
      <TextField
        label="Numéro de téléphone"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="06 12 34 56 78"
        maxLength={30}
        required
      />
      <TextField label="E-mail" name="email" type="email" autoComplete="username" maxLength={254} required />
      <TextField
        label="Mot de passe (8 caractères minimum)"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <p>Conservez bien votre mot de passe&nbsp;: il ne peut pas être récupéré en cas d’oubli.</p>
      {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
      <Button type="submit" isPending={isPending}>
        {isPending ? 'Création…' : 'Créer mon compte'}
      </Button>
    </Form>
  )
}
