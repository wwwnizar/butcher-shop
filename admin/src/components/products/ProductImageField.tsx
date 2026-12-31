import { useId } from 'react'
import { Button } from '../ui/Button.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import styles from './ProductImageField.module.css'

type Props = {
  imageUrl: string | null
  error?: string | undefined
  isPending: boolean
  onChoose: (photo: File) => void
  onRemove: () => void
}

export function ProductImageField({ imageUrl, error, isPending, onChoose, onRemove }: Props) {
  const id = useId()
  return (
    <section className={styles.field} aria-busy={isPending}>
      <h2 className={styles.title}>Photo du produit</h2>
      {imageUrl ? (
        <img src={imageUrl} alt="Photo actuelle du produit" className={styles.photo} />
      ) : (
        <p className={styles.empty}>Aucune photo. La boutique affiche une illustration à la place.</p>
      )}
      <label htmlFor={id}>{imageUrl ? 'Changer la photo' : 'Choisir une photo'}</label>
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={isPending}
        className={styles.input}
        onChange={(event) => {
          const photo = event.target.files?.[0]
          if (photo) onChoose(photo)
          // The same file can be chosen again after an error.
          event.target.value = ''
        }}
      />
      {isPending && <output>Enregistrement de la photo…</output>}
      {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
      {imageUrl && (
        <div>
          <Button variant="secondary" disabled={isPending} onClick={onRemove}>
            Retirer la photo
          </Button>
        </div>
      )}
    </section>
  )
}
