import type { OrderItem } from '../../api/orders.ts'
import { formatWeight, toKilosText } from '../../lib/weight.ts'
import { Button } from '../ui/Button.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './WeightField.module.css'

type Props = { item: OrderItem; error?: string | undefined; isPending: boolean }

/** The inside of a form that records what an item really weighs. */
export function WeightField({ item, error, isPending }: Props) {
  const isWeighed = item.actualWeightGrams !== null
  return (
    <div className={styles.field}>
      <input type="hidden" name="itemId" value={item.id} />
      <div className={styles.row}>
        <TextField
          label={`Poids réel en kg : ${item.name}`}
          name="weight"
          defaultValue={toKilosText(item.actualWeightGrams ?? item.orderedWeightGrams)}
          inputMode="decimal"
          autoComplete="off"
          maxLength={9}
          required
        />
        <Button type="submit" variant={isWeighed ? 'secondary' : 'primary'} isPending={isPending}>
          {isPending ? 'Enregistrement…' : 'Enregistrer le poids'}
        </Button>
      </div>
      {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
      <output className={styles.saved}>
        {item.actualWeightGrams !== null && `Enregistré : ${formatWeight(item.actualWeightGrams)}`}
      </output>
    </div>
  )
}
