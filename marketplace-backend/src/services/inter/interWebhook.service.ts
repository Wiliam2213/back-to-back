import { Request, Response } from 'express';
import { markOrderAsPaid } from './payments/payment-status.service';
import { sendPaymentConfirmationEmail } from './email/sendEmail.service';
import { z } from 'zod';

// Define um schema para validar o corpo do webhook do Inter
const interWebhookPayloadSchema = z.object({
  status: z.string(),
  txid: z.string(),
  // Adicione outros campos relevantes do webhook aqui para uma validação mais completa
});

export async function handleInterWebhook(req: Request, res: Response) {
  try {
    // TODO: Implementar a validação da assinatura do webhook para segurança.
    // Ex: const signature = req.headers['x-inter-signature'];
    // if (!isValidSignature(signature, req.body)) {
    //     return res.status(401).json({ error: "Invalid signature" });
    // }

    const validation = interWebhookPayloadSchema.safeParse(req.body);

    if (!validation.success) {
      console.warn('Invalid Inter webhook payload received:', validation.error);
      return res.status(400).json({ error: 'Invalid payload', details: validation.error.format() });
    }

    const { status, txid: orderId } = validation.data;

    // Banco Inter envia status = "CONCLUIDA" quando pago
    if (status !== 'CONCLUIDA') {
      return res.status(200).json({
        received: true,
        processed: false,
        reason: `Status was '${status}', not 'CONCLUIDA'.`,
      });
    }

    // 1. Atualiza o pedido (reaproveita a lógica de quando o Stripe paga)
    const order = await markOrderAsPaid(orderId, 'PIX_INTER');

    // 2. Envia o e-mail automático
    // TODO: Considerar mover o envio de e-mail para uma fila (queue) para não bloquear a resposta do webhook
    // e para adicionar resiliência em caso de falha no serviço de e-mail.
    await sendPaymentConfirmationEmail(order.customerEmail, order);

    return res.status(200).json({ success: true });
  } catch (e) {
    console.error('INTER WEBHOOK ERROR', e);
    return res.status(500).json({ error: 'Internal server error while processing Inter webhook.' });
  }
}
