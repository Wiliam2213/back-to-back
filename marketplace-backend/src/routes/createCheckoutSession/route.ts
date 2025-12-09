import { retrieveMandatoryEnvironmentVariable } from '@util';
import Decimal from 'decimal.js';
import { Request, Response, Express } from 'express';
import { Stripe } from 'stripe';
import {
  validateCreateCheckoutSessionRequestBodySchema,
  CreateCheckoutSessionRequestBody,
  CreateCheckoutSessionResponseBody,
} from './schema';

const stripePlatform = new Stripe(
  retrieveMandatoryEnvironmentVariable('MNZ_MB_STRIPE_SECRET_KEY', true) || ''
);

const redirectUrls = {
  success: retrieveMandatoryEnvironmentVariable('MNZ_MB_STRIPE_SUCCESS_URL') || '',
  cancel: retrieveMandatoryEnvironmentVariable('MNZ_MB_STRIPE_CANCEL_URL') || '',
};

const routePath = '/create-checkout-session';

function calculateUnitPrice(totalBrl: number, quantidade: number): number {
  return Decimal(totalBrl)
    .div(quantidade)
    .mul(100)
    .toNearest(1, Decimal.ROUND_HALF_EVEN)
    .toNumber();
}

async function createCheckoutSessionRoute(
  request: Request<Record<string, never>, unknown, CreateCheckoutSessionRequestBody>,
  response: Response
) {
  try {
    const { produto: product, quantidade: quantity, totalUsd } = request.body;

    const unitPrice = calculateUnitPrice(totalUsd, quantity);

    const sessionCreateParams: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: product },
            unit_amount: unitPrice,
          },
          quantity: quantity,
        },
      ],
      mode: 'payment',
      success_url: redirectUrls.success,
      cancel_url: redirectUrls.cancel,
    };

    const session = await stripePlatform.checkout.sessions.create(sessionCreateParams);
    response.status(201).json({ id: session.id });
  } catch (error) {
    console.error('Error while creating Stripe checkout session :', error);
    response.status(500).json({ error: 'Failed to create checkout session.' });
  }
}

function createRoute(express: Express) {
  express.post(
    routePath,
    validateCreateCheckoutSessionRequestBodySchema,
    createCheckoutSessionRoute
  );
}

export { createRoute };
