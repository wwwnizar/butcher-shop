import { formatMoney } from '../../lib/money.ts'
import styles from './CartTotals.module.css'

type Props = { itemsPiasters: number; deliveryPiasters: number | null; isEstimate: boolean }

export function CartTotals({ itemsPiasters, deliveryPiasters, isEstimate }: Props) {
  return (
    <div className={styles.totals}>
      <dl className={styles.lines}>
        <div>
          <dt>Viande</dt>
          <dd>{formatMoney(itemsPiasters)}</dd>
        </div>
        {deliveryPiasters !== null && (
          <div>
            <dt>Livraison</dt>
            <dd>{deliveryPiasters === 0 ? 'Gratuite' : formatMoney(deliveryPiasters)}</dd>
          </div>
        )}
        <div className={styles.total}>
          <dt>{isEstimate ? 'Total estimé' : 'Total final'}</dt>
          <dd>{formatMoney(itemsPiasters + (deliveryPiasters ?? 0))}</dd>
        </div>
      </dl>
      {isEstimate && <p className={styles.hint}>Le montant final est fixé après la découpe et la pesée.</p>}
    </div>
  )
}
