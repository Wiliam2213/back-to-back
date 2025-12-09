import nodemailer from "nodemailer";

export async function sendPaymentConfirmationEmail(to: string, order: any) {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: +process.env.SMTP_PORT!,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    const text = `
Olá,

Seu pagamento foi confirmado com sucesso!

Pedido: ${order.id}
Valor: R$ ${order.amount / 100}

Obrigado por comprar conosco!
    `;

    await transporter.sendMail({
        from: "Mercado Net Zero <no-reply@mercadonetzero.com>",
        to,
        subject: "Pagamento confirmado!",
        text
    });
}
