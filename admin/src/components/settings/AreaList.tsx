import type { DeliveryArea } from '../../api/settings.ts'
import { Button } from '../ui/Button.tsx'
import styles from './AreaList.module.css'

type Props = { areas: DeliveryArea[]; isPending: boolean; onRemove: (area: DeliveryArea) => void }

export function AreaList({ areas, isPending, onRemove }: Props) {
  if (areas.length === 0) return <p>Aucune zone pour le moment. Ajoutez une zone pour pouvoir ouvrir les commandes.</p>
  return (
    <ul className={styles.list}>
      {areas.map((area) => (
        <li key={area.id} className={styles.area}>
          <span className={styles.name}>{area.name}</span>
          <Button
            variant="secondary"
            aria-label={`Retirer ${area.name}`}
            disabled={isPending}
            onClick={() => onRemove(area)}
          >
            Retirer
          </Button>
        </li>
      ))}
    </ul>
  )
}
