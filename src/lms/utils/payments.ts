declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpay(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay'));
    document.body.appendChild(script);
  });
}

export async function initiatePayment(order: Record<string, unknown>, onSuccess: (payload: Record<string, unknown>) => void) {
  if (order.mock || order.free) {
    onSuccess({ orderId: order.orderId, mock: true });
    return;
  }

  await loadRazorpay();
  const rzp = new window.Razorpay({
    key: order.keyId,
    amount: (order.amount as number) * 100,
    currency: order.currency || 'INR',
    name: 'Master Jii Academy',
    description: order.courseTitle as string,
    order_id: order.razorpayOrderId,
    handler: (response: Record<string, unknown>) => {
      onSuccess({
        orderId: order.orderId,
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
      });
    },
    theme: { color: '#007FFF' },
  });
  rzp.open();
}
