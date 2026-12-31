import type { Label } from '../../api/catalog.ts'
import { Button } from '../ui/Button.tsx'
import styles from './LabelList.module.css'

type Props = { labels: Label[]; onEdit: (label: Label) => void; onDelete: (label: Label) => void }

export function LabelList({ labels, onEdit, onDelete }: Props) {
  return (
    <ul className={styles.list}>
      {labels.map((label) => (
        <li key={label.id} className={styles.item}>
          <span className={styles.name}>{label.name}</span>
          <Button variant="secondary" aria-label={`Modifier ${label.name}`} onClick={() => onEdit(label)}>
            Modifier
          </Button>
          <Button variant="secondary" aria-label={`Supprimer ${label.name}`} onClick={() => onDelete(label)}>
            Supprimer
          </Button>
        </li>
      ))}
    </ul>
  )
}
