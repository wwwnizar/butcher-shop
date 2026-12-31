import type { Order } from '../../api/orders.ts'
import styles from './OrderDelivery.module.css'

export function OrderDelivery({ order }: { order: Order }) {
  return (
    <section className={styles.delivery}>
      <h2>{order.customerName}</h2>
      <a href={`tel:${order.contactPhone}`} className={styles.phone}>
        Appeler : {order.contactPhone}
      </a>
      <p>
        {order.deliveryAreaName}, {order.deliveryAddress}
      </p>
      {order.notes && (
        <p className={styles.notes}>
          <strong>Remarques :</strong> {order.notes}
        </p>
      )}
    </section>
  )
}
