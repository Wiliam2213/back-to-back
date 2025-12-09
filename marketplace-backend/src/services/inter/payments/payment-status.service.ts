import { db } from '../../../util/db';

export async function markOrderAsPaid(orderId: string, method: string) {
    const order = await db.order.update({
        where: { id: orderId },
        data: {
            status: "PAID",
            paymentMethod: method,
            paidAt: new Date()
        }
    });

    return order;
}
