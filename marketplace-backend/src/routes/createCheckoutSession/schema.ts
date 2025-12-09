import { validateBody } from '@middleware';
import { number, object, string, infer as zInfer } from 'zod';

const createCheckoutSessionRequestBodySchema = object({
  produto: string().min(1, { message: 'produto is required' }),
  quantidade: number().int().positive({ message: 'quantidade must be a positive integer' }),
  totalUsd: number().positive({ message: 'totalUsd must be a positive number' }),
});

const createCheckoutSessionResponseBodySchema = object({
  id: string(),
});

const validateCreateCheckoutSessionRequestBodySchema = validateBody(
  createCheckoutSessionRequestBodySchema
);

type CreateCheckoutSessionRequestBody = zInfer<typeof createCheckoutSessionRequestBodySchema>;

type CreateCheckoutSessionResponseBody = zInfer<typeof createCheckoutSessionResponseBodySchema>;

export {
  validateCreateCheckoutSessionRequestBodySchema,
  CreateCheckoutSessionRequestBody,
  CreateCheckoutSessionResponseBody,
};
