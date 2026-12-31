import { useState } from 'react'
import { Link, useActionData, useLoaderData, useNavigation, useSearchParams } from 'react-router'
import { StockForm } from '../../components/stock/StockForm.tsx'
import { StockMovementsList } from '../../components/stock/StockMovementsList.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { ErrorMessage } from '../../components/ui/ErrorMessage.tsx'
import { SuccessMessage } from '../../components/ui/SuccessMessage.tsx'
import { formatWeight } from '../../lib/weight.ts'
import type { productStockAction, productStockLoader } from './ProductStockPage.data.ts'
import styles from './ProductStockPage.module.css'

export function ProductStockPage() {
  const { product, movements, nextBefore } = useLoaderData<typeof productStockLoader>()
  const result = useActionData<typeof productStockAction>()
  const isPending = useNavigation().formMethod === 'POST'
  // Saving starts an empty form. An error after it leaves the form alone.
  const [savedAt, setSavedAt] = useState(0)
  if (result && 'savedAt' in result && result.savedAt && result.savedAt !== savedAt) setSavedAt(result.savedAt)
  const [params] = useSearchParams()
  const isOlderPage = params.has('before')
  const name = `${product.category.name} ${product.variant.name}`

  return (
    <div className={styles.page}>
      <title>{`Stock : ${name} | Kilo et Quart`}</title>
      <div>
        <Link to="/products" className={styles.back}>
          Tous les produits
        </Link>
        <h1>Stock : {name}</h1>
        <p className={styles.stock}>Disponible actuellement : {formatWeight(product.stockGrams)}</p>
      </div>
      <StockForm key={savedAt} stockGrams={product.stockGrams} isPending={isPending}>
        {!isPending && result && 'error' in result && result.error && <ErrorMessage>{result.error}</ErrorMessage>}
        {!isPending && result && 'message' in result && result.message && <SuccessMessage>{result.message}</SuccessMessage>}
      </StockForm>
      <section>
        <h2>Historique des mouvements</h2>
        {movements.length === 0 ? <p>Aucun mouvement pour le moment.</p> : <StockMovementsList movements={movements} />}
        <nav aria-label="Pages de l’historique" className={styles.pages}>
          {isOlderPage && (
            <ButtonLink variant="secondary" to="?">
              Mouvements plus récents
            </ButtonLink>
          )}
          {nextBefore !== null && (
            <ButtonLink variant="secondary" to={`?before=${nextBefore}`}>
              Mouvements plus anciens
            </ButtonLink>
          )}
        </nav>
      </section>
    </div>
  )
}
