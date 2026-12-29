export type PaymentMethod = 'cod' | 'card' | 'momo' | 'vnpay' | 'bank';

export interface PaymentResult {
  status: 'paid' | 'unpaid';
  reference: string;
}

export interface PaymentProvider {
  name: string;
  charge(input: { orderId: string; amount: number; method: PaymentMethod }): Promise<PaymentResult>;
}

// Sandbox gateway: card/e-wallet methods succeed immediately, COD is collected on delivery,
// and bank transfers stay unpaid until the transfer is confirmed (webhook or staff).
export const transferCode = (orderId: string) => `PC${orderId.slice(-8).toUpperCase()}`;

export const sandboxPayment: PaymentProvider = {
  name: 'sandbox',
  async charge({ orderId, method }) {
    if (method === 'bank') return { status: 'unpaid', reference: transferCode(orderId) };
    const reference = `${method.toUpperCase()}-${orderId.slice(-8).toUpperCase()}-${Date.now().toString(36)}`;
    return { status: method === 'cod' ? 'unpaid' : 'paid', reference };
  },
};

export const payment: PaymentProvider = sandboxPayment;
