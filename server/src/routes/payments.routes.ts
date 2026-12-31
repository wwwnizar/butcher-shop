import express, { Router } from 'express'
import { AppError } from '../errors.ts'
import { gateway } from '../services/payment-gateway.ts'
import { confirmPayment } from '../services/payments.service.ts'

/** Called by Stripe, without a login: the signature is the proof. */
export const paymentsRoutes = Router()

paymentsRoutes.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  let session
  try {
    session = gateway.readWebhook(req.body, req.get('stripe-signature') ?? '')
  } catch {
    throw new AppError('INVALID_REQUEST', 'Signature de paiement non valide.')
  }
  if (session) await confirmPayment(session)
  res.json({ received: true })
})
