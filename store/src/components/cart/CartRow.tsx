import { nameOf } from '../../api/catalog.ts'
import type { CartItem } from '../../lib/cart.ts'
import { formatMoney } from '../../lib/money.ts'
import { formatWeight } from '../../lib/weight.ts'
import { ProductImage } from '../products/ProductImage.tsx'
import { WeightPicker } from '../products/WeightPicker.tsx'
import { Button } from '../ui/Button.tsx'
import styles from './CartRow.module.css'

type Props = { item: CartItem; onWeightChange: (grams: number) => void; onRemove: () => void }

export function CartRow({ item, onWeightChange, onRemove }: Props) {
  const { product, weightGrams, pricePiasters, problem } = item
  const name = product ? nameOf(product) : 'Article indisponible'
  return (
    <li className={styles.row}>
      {product && (
        <div className={styles.image}>
          <ProductImage product={product} />
        </div>
      )}
      <div className={styles.details}>
        <h2 className={styles.name}>{name}</h2>
        {problem === 'gone' && <p className={styles.problem}>Ce produit n’est plus disponible. Retirez-le pour continuer.</p>}
        {problem === 'short' && product && (
          <p className={styles.problem}>
            Vous avez demandé {formatWeight(weightGrams)}, mais il ne reste que {formatWeight(product.availableGrams)}.{' '}
            <button type="button" className={styles.fix} onClick={() => onWeightChange(product.availableGrams)}>
              Prendre le reste
            </button>
          </p>
        )}
        {problem === null && <p>{formatMoney(pricePiasters)}</p>}
      </div>
      <div className={styles.actions}>
        {problem === null && product && (
          <WeightPicker
            label={`Poids\u00a0: ${name}`}
            weightGrams={weightGrams}
            maxGrams={product.availableGrams}
            onWeightChange={onWeightChange}
          />
        )}
        <Button variant="secondary" aria-label={`Retirer ${name} du panier`} onClick={onRemove}>
          Retirer
        </Button>
      </div>
    </li>
  )
}
