import { validateBody } from '@middleware';
import { number, object, string, infer as zInfer } from 'zod';

const createPixBillingRequestBodySchema = object({
  valor: number().positive({ message: 'O valor deve ser um número positivo.' }),
  cpf: string()
    .trim()
    .regex(/^\d{11}$/, {
      message: 'O CPF fornecido é inválido. Deve conter 11 dígitos.',
    })
    .optional(),
  cnpj: string()
    .trim()
    .regex(/^\d{14}$/, {
      message: 'O CNPJ fornecido é inválido. Deve conter 14 dígitos.',
    })
    .optional(),
  nome: string()
    .trim()
    .min(2, { message: 'O nome deve ter no mínimo 2 caracteres.' })
    .max(32, { message: 'O nome deve ter no máximo 32 caracteres.' }),
}).refine((data) => Boolean(data.cpf) !== Boolean(data.cnpj), {
  message: 'Informe CPF ou CNPJ, mas não ambos.',
});

type CreatePixBillingRequestBody = zInfer<typeof createPixBillingRequestBodySchema>;

const createPixBillingResponseBodySchema = object({
  pixCopiaECola: string(),
  qrCode: string(),
});

type CreatePixBillingResponseBody = zInfer<typeof createPixBillingResponseBodySchema>;

const validateCreatePixBillingRequestBody = validateBody(createPixBillingRequestBodySchema);

export {
  CreatePixBillingRequestBody,
  CreatePixBillingResponseBody,
  validateCreatePixBillingRequestBody,
};
