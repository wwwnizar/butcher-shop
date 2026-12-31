import { useLoaderData } from 'react-router'
import { CartRow } from '../../components/cart/CartRow.tsx'
import { CartTotals } from '../../components/cart/CartTotals.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { PageMessage } from '../../components/ui/PageMessage.tsx'
import { useCart } from '../../hooks/useCart.ts'
import { setCartWeight } from '../../lib/cart-storage.ts'
import { readCartItems } from '../../lib/cart.ts'
import type { productsLoader } from '../ProductsPage/ProductsPage.data.ts'
import { useStoreData } from '../StoreLayout/StoreLayout.data.ts'
import styles from './CartPage.module.css'

export function CartPage() {
  const { products } = useLoaderData<typeof productsLoader>()
  const { info } = useStoreData()
  const { items, totalPiasters, canOrder } = readCartItems(useCart(), products)

  if (items.length === 0) {
    return (
      <PageMessage>
        <title>Panier | Kilo et Quart</title>
        <h1>Votre panier est vide</h1>
        <ButtonLink to="/">Voir les produits</ButtonLink>
      </PageMessage>
    )
  }
  return (
    <>
      <title>Panier | Kilo et Quart</title>
      <h1>Panier</h1>
      <div className={styles.cart}>
        <ul className={styles.items}>
          {items.map((item) => (
            <CartRow
              key={item.productId}
              item={item}
              onWeightChange={(grams) => setCartWeight(item.productId, grams)}
              onRemove={() => setCartWeight(item.productId, 0)}
            />
          ))}
        </ul>
        <div className={styles.summary}>
          {totalPiasters > 0 && (
            <CartTotals itemsPiasters={totalPiasters} deliveryPiasters={info.deliveryFeePiasters} isEstimate />
          )}
          {!info.ordersOpen && <p>Les commandes en ligne sont fermées pour le moment. Votre panier reste enregistré.</p>}
          {info.ordersOpen && !canOrder && <p>Vérifiez les produits signalés pour continuer.</p>}
          {info.ordersOpen && canOrder && <ButtonLink to="/checkout">Passer la commande</ButtonLink>}
          <ButtonLink to="/" variant="secondary">
            Ajouter d’autres produits
          </ButtonLink>
        </div>
      </div>
    </>
  )
}
