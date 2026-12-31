import { useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { nameOf } from '../../api/catalog.ts'
import { ProductImage } from '../../components/products/ProductImage.tsx'
import { WeightPicker } from '../../components/products/WeightPicker.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { useCart } from '../../hooks/useCart.ts'
import { setCartWeight } from '../../lib/cart-storage.ts'
import { formatMoney } from '../../lib/money.ts'
import { formatWeight, priceOf, STEP_GRAMS } from '../../lib/weight.ts'
import type { productLoader } from './ProductPage.data.ts'
import styles from './ProductPage.module.css'

export function ProductPage() {
  const { product } = useLoaderData<typeof productLoader>()
  const { id, availableGrams, pricePerKgPiasters, description } = product
  const inCart = useCart().find(({ productId }) => productId === id)?.weightGrams ?? 0
  const [weight, setWeight] = useState(Math.min(1000, availableGrams))
  const [isAdded, setIsAdded] = useState(false)
  const left = availableGrams - inCart
  const chosen = Math.min(weight, left)

  return (
    <>
      <title>{`${nameOf(product)} | Kilo et Quart`}</title>
      <Link to="/" className={styles.back}>
        Tous les produits
      </Link>
      <article className={styles.product}>
        <div className={styles.image}>
          <ProductImage product={product} />
        </div>
        <div className={styles.details}>
          <h1>{nameOf(product)}</h1>
          <p className={styles.price}>{formatMoney(pricePerKgPiasters)} le kilo</p>
          {description && <p className={styles.description}>{description}</p>}
          {availableGrams === 0 && <p className={styles.soldOut}>Indisponible pour le moment</p>}
          {left >= STEP_GRAMS && (
            <>
              <div className={styles.choice}>
                <WeightPicker label="Poids" weightGrams={chosen} maxGrams={left} onWeightChange={setWeight} />
                <strong className={styles.total}>{formatMoney(priceOf(chosen, pricePerKgPiasters))}</strong>
              </div>
              <Button
                onClick={() => {
                  setCartWeight(id, inCart + chosen)
                  setIsAdded(true)
                }}
              >
                Ajouter au panier
              </Button>
            </>
          )}
          {inCart > 0 && (
            <div className={styles.inCart}>
              <output>
                {isAdded ? 'Ajouté. ' : ''}Dans votre panier&nbsp;: {formatWeight(inCart)}
                {left < STEP_GRAMS && ', soit tout le stock disponible'}
              </output>
              <ButtonLink to="/cart" variant="secondary">
                Voir le panier
              </ButtonLink>
            </div>
          )}
        </div>
      </article>
    </>
  )
}
