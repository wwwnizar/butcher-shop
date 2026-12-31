import { useLoaderData } from 'react-router'
import type { catalogLoader } from './CatalogPage.data.ts'
import styles from './CatalogPage.module.css'
import { CatalogSection } from './CatalogSection.tsx'

export function CatalogPage() {
  const { categories, variants } = useLoaderData<typeof catalogLoader>()
  return (
    <>
      <title>Catalogue | Kilo et Quart</title>
      <h1>Catalogue</h1>
      <div className={styles.sections}>
        <CatalogSection kind="categories" title="Catégories" hint="Le type de viande, par exemple Angus ou Wagyu." labels={categories} />
        <CatalogSection kind="variants" title="Découpes" hint="La façon de découper, par exemple haché ou steak." labels={variants} />
      </div>
    </>
  )
}
