import type { ReactNode } from 'react'
import { Form } from 'react-router'
import type { Settings } from '../../api/settings.ts'
import { toEurosText } from '../../lib/money.ts'
import { Button } from '../ui/Button.tsx'
import { Checkbox } from '../ui/Checkbox.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './SettingsForm.module.css'

/** The children are the result of saving. */
export function SettingsForm(props: { settings: Settings; isPending: boolean; children: ReactNode }) {
  const { settings, isPending, children } = props
  const { deliveryFeePiasters, contactPhone, ordersOpen } = settings
  return (
    <Form method="post" className={styles.form}>
      <Checkbox label="Accepter les commandes en ligne" name="ordersOpen" defaultChecked={ordersOpen} />
      <TextField
        label="Frais de livraison (€)"
        name="fee"
        defaultValue={deliveryFeePiasters === null ? '' : toEurosText(deliveryFeePiasters)}
        inputMode="decimal"
        autoComplete="off"
        maxLength={8}
        required
      />
      <TextField
        label="Téléphone de la boutique affiché aux clients"
        name="phone"
        type="tel"
        autoComplete="off"
        defaultValue={contactPhone ?? ''}
        maxLength={30}
        required
      />
      {children}
      <div>
        <Button type="submit" isPending={isPending}>
          {isPending ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </div>
    </Form>
  )
}
