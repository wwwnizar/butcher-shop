import type { Product } from '../../api/catalog.ts'
import { formatMoney } from '../../lib/money.ts'
import { formatWeight } from '../../lib/weight.ts'
import { Button } from '../ui/Button.tsx'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import styles from './ProductRow.module.css'

type Props = {
  product: Product
  editPath: string
  isPending: boolean
  error?: string | undefined
  onActiveChange: (isActive: boolean) => void
}

export function ProductRow({ product, editPath, isPending, error, onActiveChange }: Props) {
  const name = `${product.category.name} ${product.variant.name}`
  return (
    <li className={styles.row}>
      <div className={styles.details}>
        <h2 className={styles.name}>{name}</h2>
        <p>
          {formatMoney(product.pricePerKgPiasters)}/kg
          {!product.isActive && <span className={styles.hidden}>Masqué dans la boutique</span>}
        </p>
        <p>Stock : {formatWeight(product.stockGrams)}</p>
      </div>
      <div className={styles.actions}>
        <ButtonLink variant="secondary" to={`/products/${product.id}/stock`} aria-label={`Stock : ${name}`}>
          Stock
        </ButtonLink>
        <ButtonLink variant="secondary" to={editPath} aria-label={`Modifier : ${name}`}>
          Modifier
        </ButtonLink>
        <Button
          variant="secondary"
          isPending={isPending}
          aria-label={`${product.isActive ? 'Masquer' : 'Afficher'} : ${name}`}
          onClick={() => onActiveChange(!product.isActive)}
        >
          {product.isActive ? 'Masquer' : 'Afficher'}
        </Button>
      </div>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </li>
  )
}
