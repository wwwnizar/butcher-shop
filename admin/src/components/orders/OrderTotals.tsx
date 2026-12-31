import type { Order } from '../../api/orders.ts'
import { formatMoney } from '../../lib/money.ts'
import styles from './OrderTotals.module.css'

export function OrderTotals({ order }: { order: Order }) {
  return (
    <dl className={styles.totals}>
      <div>
        <dt>Livraison</dt>
        <dd>{formatMoney(order.deliveryFeePiasters)}</dd>
      </div>
      <div className={styles.total}>
        <dt>{order.isTotalFinal ? 'À payer par le client' : 'Total estimé'}</dt>
        <dd>{formatMoney(order.totalPiasters)}</dd>
      </div>
    </dl>
  )
}
