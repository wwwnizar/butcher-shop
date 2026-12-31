import { useActionData, useLoaderData, useLocation, useNavigation } from 'react-router'
import { ProductForm } from '../../components/products/ProductForm.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { PageMessage } from '../../components/ui/PageMessage.tsx'
import type { editProductLoader, newProductLoader, saveProductAction } from './ProductFormPage.data.ts'
import { ProductImageSection } from './ProductImageSection.tsx'

export function ProductFormPage() {
  const { product, categories, variants } = useLoaderData<typeof newProductLoader | typeof editProductLoader>()
  const result = useActionData<typeof saveProductAction>()
  const navigation = useNavigation()
  const { search } = useLocation()

  if (!product && (categories.length === 0 || variants.length === 0)) {
    return (
      <PageMessage>
        <title>Nouveau produit | Kilo et Quart</title>
        <h1>Complétez d’abord le catalogue</h1>
        <p>Un produit associe une catégorie et une découpe : il en faut au moins une de chaque.</p>
        <ButtonLink to="/catalog">Ouvrir le catalogue</ButtonLink>
      </PageMessage>
    )
  }
  const title = product ? `${product.category.name} ${product.variant.name}` : 'Nouveau produit'
  return (
    <>
      <title>{`${title} | Kilo et Quart`}</title>
      <h1>{title}</h1>
      <ProductForm
        product={product}
        categories={categories}
        variants={variants}
        error={result?.error}
        isPending={navigation.formMethod === 'POST'}
        backTo={`/products${search}`}
      />
      {product && <ProductImageSection product={product} />}
    </>
  )
}
