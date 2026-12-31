import type { OrderStatus } from '../../api/orders.ts'

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Reçue',
  preparing: 'En préparation',
  out_for_delivery: 'En livraison',
  delivered: 'Livrée',
  cancelled: 'Annulée',
}

export const STEPS: OrderStatus[] = ['new', 'preparing', 'out_for_delivery', 'delivered']
