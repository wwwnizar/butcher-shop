import type { NextStatus, OrderStatus } from '../../api/orders.ts'

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Nouvelle',
  preparing: 'En préparation',
  out_for_delivery: 'En livraison',
  delivered: 'Livrée',
  cancelled: 'Annulée',
}

/** Where an order goes next, and the button that takes it there. */
export const NEXT_STEP: Partial<Record<OrderStatus, { status: NextStatus; label: string }>> = {
  new: { status: 'preparing', label: 'Commencer la préparation' },
  preparing: { status: 'out_for_delivery', label: 'Partir en livraison' },
  out_for_delivery: { status: 'delivered', label: 'Livrée et payée' },
}
