import { useState } from 'react'
import { Form, Link, useActionData, useLoaderData, useNavigation, useSearchParams } from 'react-router'
import { CartTotals } from '../../components/cart/CartTotals.tsx'
import { OrderItems } from '../../components/orders/OrderItems.tsx'
import { OrderProgress } from '../../components/orders/OrderProgress.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { ErrorMessage } from '../../components/ui/ErrorMessage.tsx'
import { FormActions } from '../../components/ui/FormActions.tsx'
import { SuccessMessage } from '../../components/ui/SuccessMessage.tsx'
import { useAutoRefresh } from '../../hooks/useAutoRefresh.ts'
import { formatDateTime } from '../../lib/dates.ts'
import { formatMoney } from '../../lib/money.ts'
import type { cancelOrderAction, orderLoader } from './OrderPage.data.ts'
import styles from './OrderPage.module.css'

export function OrderPage() {
  const { order } = useLoaderData<typeof orderLoader>()
  const result = useActionData<typeof cancelOrderAction>()
  const isPending = useNavigation().formMethod === 'POST'
  const [isAsking, setIsAsking] = useState(false)
  const [params] = useSearchParams()
  useAutoRefresh()
  const canCancel = order.status === 'new'

  return (
    <div className={styles.page}>
      <title>{`Commande n°\u00a0${order.id} | Kilo et Quart`}</title>
      <div>
        <Link to="/orders" className={styles.back}>
          Toutes mes commandes
        </Link>
        <h1>Commande n°&nbsp;{order.id}</h1>
        <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
      </div>
      {params.has('placed') && canCancel && (
        <SuccessMessage>Nous avons bien reçu votre commande. Nous vous appellerons pour convenir de l’heure de livraison.</SuccessMessage>
      )}
      <OrderProgress status={order.status} />
      {result?.error && !isPending && <ErrorMessage>{result.error}</ErrorMessage>}
      <OrderItems items={order.items} />
      <CartTotals
        itemsPiasters={order.totalPiasters - order.deliveryFeePiasters}
        deliveryPiasters={order.deliveryFeePiasters}
        isEstimate={!order.isTotalFinal}
      />
      {order.paidAt && <SuccessMessage>Commande payée par carte.</SuccessMessage>}
      {order.canPayOnline && (
        <Form method="post">
          <input type="hidden" name="intent" value="pay" />
          <p>Payez maintenant par carte, ou en espèces à la livraison.</p>
          <Button type="submit" isPending={isPending}>
            Payer {formatMoney(order.totalPiasters)} par carte
          </Button>
        </Form>
      )}
      <section className={styles.delivery}>
        <h2>Livraison</h2>
        <p>
          {order.deliveryAddress}, {order.deliveryAreaName}
        </p>
        <p>
          {order.contactPhone}
        </p>
        {order.notes && <p>Remarques&nbsp;: {order.notes}</p>}
      </section>
      {canCancel && (
        <div>
          <Button variant="secondary" onClick={() => setIsAsking(true)}>
            Annuler la commande
          </Button>
        </div>
      )}
      {canCancel && isAsking && (
        <Dialog title="Annuler la commande&nbsp;?" onClose={() => setIsAsking(false)}>
          <Form method="post" onSubmit={() => setIsAsking(false)} className={styles.question}>
            <p>Cette action est définitive, mais vous pourrez passer une nouvelle commande.</p>
            <FormActions>
              <Button type="submit">Oui, annuler</Button>
              <Button variant="secondary" onClick={() => setIsAsking(false)}>
                Non, la conserver
              </Button>
            </FormActions>
          </Form>
        </Dialog>
      )}
    </div>
  )
}
