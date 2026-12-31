import { useLoaderData, useLocation, useSearchParams } from 'react-router'
import { FilterLinks } from '../../components/ui/FilterLinks.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { ProductItem } from './ProductItem.tsx'
import type { productsLoader } from './ProductsPage.data.ts'
import styles from './ProductsPage.module.css'

export function ProductsPage() {
  const { products, categories } = useLoaderData<typeof productsLoader>()
  const { search } = useLocation()
  const [params] = useSearchParams()
  const categoryId = params.get('category')
  const shown = categoryId ? products.filter(({ category }) => String(category.id) === categoryId) : products

  return (
    <>
      <title>Produits | Kilo et Quart</title>
      <div className={styles.heading}>
        <h1>Produits</h1>
        <ButtonLink to={`/products/new${search}`}>Nouveau produit</ButtonLink>
      </div>
      {products.length > 0 && <FilterLinks label="Filtrer par catégorie" param="category" options={categories} selectedId={categoryId} />}
      {shown.length === 0 ? (
        <p className={styles.empty}>
          {products.length === 0 ? 'Aucun produit pour le moment. Commencez avec le bouton « Nouveau produit ».' : 'Aucun produit dans cette catégorie.'}
        </p>
      ) : (
        <ul className={styles.list}>
          {shown.map((product) => (
            <ProductItem key={product.id} product={product} />
          ))}
        </ul>
      )}
    </>
  )
}
