import { Navigate, useLocation, useRevalidator, useRouteError } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { Button } from '../../components/ui/Button.tsx'
import { PageMessage } from '../../components/ui/PageMessage.tsx'
import { loginPath } from '../../lib/return-to.ts'

export function ErrorPage() {
  const error = useRouteError()
  const { revalidate, state } = useRevalidator()
  const { pathname, search } = useLocation()

  // The session ended while the page was open.
  if (error instanceof ApiError && error.code === 'NOT_LOGGED_IN') {
    return <Navigate to={loginPath(window.location.origin + pathname + search)} replace />
  }
  return (
    <PageMessage isError>
      <h1>Un problème est survenu</h1>
      <p>{error instanceof ApiError ? error.message : 'Une erreur s’est produite sur cette page. Veuillez réessayer.'}</p>
      <Button isPending={state === 'loading'} onClick={() => void revalidate()}>
        Réessayer
      </Button>
    </PageMessage>
  )
}
