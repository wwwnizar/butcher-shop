import { Link } from 'react-router'
import { PageMessage } from '../../components/ui/PageMessage.tsx'

export function NotFoundPage() {
  return (
    <PageMessage>
      <h1>Page introuvable</h1>
      <Link to="/">Retour à l’accueil</Link>
    </PageMessage>
  )
}
