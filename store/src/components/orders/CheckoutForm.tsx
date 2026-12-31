import type { ReactNode } from 'react'
import { Form } from 'react-router'
import { Button } from '../ui/Button.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import { Select } from '../ui/Select.tsx'
import { TextArea } from '../ui/TextArea.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './CheckoutForm.module.css'

type Props = {
  areas: { id: number; name: string }[]
  phone: string
  error?: string | undefined
  isPending: boolean
  /** The totals, and the fields that the customer does not fill in. */
  children: ReactNode
}

export function CheckoutForm({ areas, phone, error, isPending, children }: Props) {
  return (
    <Form method="post" className={styles.form}>
      <div className={styles.fields}>
        <Select label="Zone de livraison" name="deliveryAreaId" options={areas} required />
        <TextArea
          label="Adresse complète"
          name="deliveryAddress"
          autoComplete="street-address"
          placeholder="Numéro et rue, code postal, ville, étage"
          maxLength={500}
          required
        />
        <TextField
          label="Téléphone de contact"
          name="contactPhone"
          type="tel"
          autoComplete="tel"
          placeholder="06 12 34 56 78"
          defaultValue={phone}
          maxLength={30}
          required
        />
        <TextArea label="Remarques (facultatif)" name="notes" placeholder="Par exemple&nbsp;: sans gras" maxLength={500} />
      </div>
      <div className={styles.summary}>
        {children}
        <p>Paiement en espèces à la réception. Nous vous appellerons pour convenir de l’heure de livraison.</p>
        {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
        <Button type="submit" isPending={isPending}>
          {isPending ? 'Enregistrement…' : 'Confirmer la commande'}
        </Button>
      </div>
    </Form>
  )
}
