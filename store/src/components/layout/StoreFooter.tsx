import type { StoreInfo } from '../../api/store-info.ts'
import { formatMoney } from '../../lib/money.ts'
import styles from './StoreFooter.module.css'

export function StoreFooter({ info }: { info: StoreInfo }) {
  const { areas, contactPhone, deliveryFeePiasters } = info
  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        {areas.length > 0 && <p>Nous livrons&nbsp;: {areas.map(({ name }) => name).join(', ')}</p>}
        {deliveryFeePiasters !== null && (
          <p>
            Livraison&nbsp;: {deliveryFeePiasters === 0 ? 'gratuite' : formatMoney(deliveryFeePiasters)}. Paiement en
            espèces à la réception.
          </p>
        )}
        {contactPhone && (
          <a href={`tel:${contactPhone}`} className={styles.phone}>
            Appelez-nous&nbsp;: {contactPhone}
          </a>
        )}
      </div>
    </footer>
  )
}
