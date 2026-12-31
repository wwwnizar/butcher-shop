import { Outlet, ScrollRestoration, useLoaderData, useNavigation } from 'react-router'
import { StoreFooter } from '../../components/layout/StoreFooter.tsx'
import { StoreHeader } from '../../components/layout/StoreHeader.tsx'
import { useCart } from '../../hooks/useCart.ts'
import type { storeLoader } from './StoreLayout.data.ts'
import styles from './StoreLayout.module.css'

export function StoreLayout() {
  const { user, info, isDemo } = useLoaderData<typeof storeLoader>()
  const { state } = useNavigation()
  return (
    <div className={styles.page}>
      <StoreHeader userName={user?.name ?? null} cartCount={useCart().length} />
      {isDemo && <p className={styles.notice}>Site de démonstration&nbsp;: ne saisissez pas de données réelles, les commandes ne sont pas livrées.</p>}
      {!info.ordersOpen && <p className={styles.notice}>Les commandes en ligne sont fermées pour le moment. Vous pouvez parcourir les produits et préparer votre panier.</p>}
      <main className={styles.main} aria-busy={state === 'loading'}>
        <Outlet />
      </main>
      <StoreFooter info={info} />
      <ScrollRestoration />
    </div>
  )
}
