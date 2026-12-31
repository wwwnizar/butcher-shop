import { useState } from 'react'
import { Form, Link, useActionData, useLoaderData, useNavigation } from 'react-router'
import { OrderDelivery } from '../../components/orders/OrderDelivery.tsx'
import { OrderItemRow } from '../../components/orders/OrderItemRow.tsx'
import { OrderTotals } from '../../components/orders/OrderTotals.tsx'
import { NEXT_STEP } from '../../components/orders/status.ts'
import { StatusBadge } from '../../components/orders/StatusBadge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { ErrorMessage } from '../../components/ui/ErrorMessage.tsx'
import { FormActions } from '../../components/ui/FormActions.tsx'
import { useAutoRefresh } from '../../hooks/useAutoRefresh.ts'
import { formatDateTime } from '../../lib/dates.ts'
import { formatMoney } from '../../lib/money.ts'
import { ItemWeightForm } from './ItemWeightForm.tsx'
import type { orderAction, orderLoader } from './OrderPage.data.ts'
import styles from './OrderPage.module.css'

export function OrderPage() {
  const { order } = useLoaderData<typeof orderLoader>()
  const result = useActionData<typeof orderAction>()
  const isPending = useNavigation().formMethod === 'POST'
  const [question, setQuestion] = useState<'delivered' | 'cancel' | null>(null)
  useAutoRefresh()
  const next = NEXT_STEP[order.status]
  const close = () => setQuestion(null)
  const needsWeights = order.status === 'preparing' && !order.isTotalFinal

  return (
    <div className={styles.page}>
      <title>{`Commande n° ${order.id} | Kilo et Quart`}</title>
      <div>
        <Link to="/orders" className={styles.back}>
          Toutes les commandes
        </Link>
        <div className={styles.heading}>
          <h1>Commande n° {order.id}</h1>
          <StatusBadge status={order.status} />
        </div>
        <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
      </div>
      <OrderDelivery order={order} />
      <ul className={styles.items}>
        {order.items.map((item) => (
          <OrderItemRow key={item.id} item={item}>
            {order.status === 'preparing' && <ItemWeightForm item={item} />}
          </OrderItemRow>
        ))}
      </ul>
      <OrderTotals order={order} />
      {result?.error && !isPending && <ErrorMessage>{result.error}</ErrorMessage>}
      {needsWeights && <p>Enregistrez le poids réel de chaque produit ; vous pourrez ensuite envoyer la commande en livraison.</p>}
      {next && (
        <FormActions>
          {next.status === 'delivered' ? (
            <Button isPending={isPending} onClick={() => setQuestion('delivered')}>
              {next.label}
            </Button>
          ) : (
            <Form method="post">
              <input type="hidden" name="status" value={next.status} />
              <Button type="submit" isPending={isPending} disabled={needsWeights}>
                {next.label}
              </Button>
            </Form>
          )}
          <Button variant="secondary" disabled={isPending} onClick={() => setQuestion('cancel')}>
            Annuler la commande
          </Button>
        </FormActions>
      )}
      {next?.status === 'delivered' && question === 'delivered' && (
        <Dialog title={`Commande n° ${order.id} livrée ?`} onClose={close}>
          <Form method="post" onSubmit={close} className={styles.question}>
            <input type="hidden" name="status" value="delivered" />
            <p>Montant : {formatMoney(order.totalPiasters)}. La commande ne pourra plus être annulée ni modifiée.</p>
            <FormActions>
              <Button type="submit">Oui, elle est livrée</Button>
              <Button variant="secondary" onClick={close}>
                Pas encore
              </Button>
            </FormActions>
          </Form>
        </Dialog>
      )}
      {next && question === 'cancel' && (
        <Dialog title={`Annuler la commande n° ${order.id} ?`} onClose={close}>
          <Form method="post" onSubmit={close} className={styles.question}>
            <input type="hidden" name="cancel" value="yes" />
            <p>Les quantités seront remises en stock et la commande ne pourra pas être rétablie.</p>
            <FormActions>
              <Button type="submit">Oui, l’annuler</Button>
              <Button variant="secondary" onClick={close}>
                Non, la garder
              </Button>
            </FormActions>
          </Form>
        </Dialog>
      )}
    </div>
  )
}
