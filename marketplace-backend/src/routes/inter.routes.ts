import { Express } from 'express';
import { handleInterWebhook } from '../services/inter/interWebhook.service';

const routePath = '/inter/webhook';

function createRoute(express: Express) {
  express.post(routePath, handleInterWebhook);
}

export { createRoute };