import type { StockReason } from '../../api/stock.ts'

export const REASON_LABELS: Record<StockReason, string> = {
  restock: 'Arrivage',
  waste: 'Perte',
  correction: 'Correction d’inventaire',
  sale: 'Vente',
  weight_adjustment: 'Écart de poids',
  order_cancelled: 'Commande annulée',
}
