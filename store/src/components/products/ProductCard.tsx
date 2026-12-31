import { Link } from 'react-router'
import { nameOf, type Product } from '../../api/catalog.ts'
import { formatMoney } from '../../lib/money.ts'
import styles from './ProductCard.module.css'
import { ProductImage } from './ProductImage.tsx'

export function ProductCard({ product }: { product: Product }) {
  const isSoldOut = product.availableGrams === 0
  return (
    <li className={styles.card} data-sold-out={isSoldOut || undefined}>
      <ProductImage product={product} />
      <div className={styles.details}>
        <h2 className={styles.name}>
          <Link to={`/products/${product.id}`} className={styles.link}>
            {nameOf(product)}
          </Link>
        </h2>
        <p>
          <strong className={styles.price}>{formatMoney(product.pricePerKgPiasters)}</strong> le kilo
        </p>
        {isSoldOut && <p className={styles.soldOut}>Indisponible pour le moment</p>}
      </div>
    </li>
  )
}
