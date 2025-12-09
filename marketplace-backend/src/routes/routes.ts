import { createRoute as createCheckoutSessionRoute } from './createCheckoutSession';
import { createRoute as createPixBillingRoute } from './createPixBilling';
import { createRoute as createInterWebhookRoute } from './inter.routes';
import { Express } from 'express';

export function createRoutes(express: Express) {
  createCheckoutSessionRoute(express);
  createPixBillingRoute(express);
  createInterWebhookRoute(express);
}
