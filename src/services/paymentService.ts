
declare global {
    interface Window {
        Razorpay: any;
    }
}

export interface PaymentOrder {
    id: string;
    amount: number;
    currency: string;
    receipt: string;
}

export interface RazorpayOptions {
    key: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    image?: string;
    order_id: string;
    handler: (response: any) => void;
    prefill?: {
        name?: string;
        email?: string;
        contact?: string;
    };
    theme?: {
        color?: string;
    };
}

class PaymentService {
    private isScriptLoaded = false;

    constructor() {
        this.loadRazorpayScript();
    }

    private loadRazorpayScript(): Promise<boolean> {
        return new Promise((resolve) => {
            if (this.isScriptLoaded || window.Razorpay) {
                this.isScriptLoaded = true;
                resolve(true);
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => {
                this.isScriptLoaded = true;
                resolve(true);
            };
            script.onerror = () => {
                this.isScriptLoaded = false;
                resolve(false);
            };
            document.body.appendChild(script);
        });
    }

    // Mock order creation - in production this should call your backend
    async createOrder(amount: number, currency: string = 'INR'): Promise<PaymentOrder> {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // For testing, we just generate a random ID
        // In production, you MUST create the order on your backend using Razorpay API
        return {
            id: `order_${Math.random().toString(36).substring(7)}`,
            amount: amount * 100, // Razorpay expects amount in paise
            currency,
            receipt: `receipt_${Date.now()}`
        };
    }

    async initializePayment(
        order: PaymentOrder,
        userDetails: { name: string; email: string },
        onSuccess: (response: any) => void,
        onFailure: (error: any) => void
    ) {
        const res = await this.loadRazorpayScript();

        if (!res) {
            onFailure(new Error('Razorpay SDK failed to load. Are you online?'));
            return;
        }

        const options: RazorpayOptions = {
            key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag', // Fallback for dev
            amount: order.amount,
            currency: order.currency,
            name: 'SearchCenter',
            description: 'Pro Subscription',
            image: '/logo.png', // Make sure you have a logo or remove this
            order_id: order.id, // This should come from backend in production
            handler: function (response: any) {
                onSuccess(response);
            },
            prefill: {
                name: userDetails.name,
                email: userDetails.email,
            },
            theme: {
                color: '#2563eb', // Blue-600
            },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.on('payment.failed', function (response: any) {
            onFailure(response.error);
        });
        paymentObject.open();
    }
}

export const paymentService = new PaymentService();
