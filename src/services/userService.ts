import { doc, updateDoc, getDoc, setDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface UserSubscription {
    planId: 'free' | 'pro' | 'unlimited';
    status: 'active' | 'cancelled' | 'expired';
    startDate: string;
    endDate?: string;
    billingCycle: 'monthly' | 'yearly';
    razorpaySubscriptionId?: string;
}

export interface PaymentDetails {
    orderId: string;
    paymentId: string;
    signature?: string;
    amount: number;
    currency: string;
    status: 'success' | 'failed';
    timestamp: string;
}

class UserService {
    async updateUserSubscription(
        uid: string,
        planId: 'free' | 'pro' | 'unlimited',
        billingCycle: 'monthly' | 'yearly',
        paymentDetails?: PaymentDetails
    ) {
        try {
            const userRef = doc(db, 'users', uid);

            // Calculate end date based on billing cycle
            const startDate = new Date();
            const endDate = new Date(startDate);
            if (billingCycle === 'monthly') {
                endDate.setMonth(endDate.getMonth() + 1);
            } else {
                endDate.setFullYear(endDate.getFullYear() + 1);
            }

            const subscriptionData: UserSubscription = {
                planId,
                status: 'active',
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                billingCycle
            };

            const updateData: any = {
                subscription: subscriptionData,
                isPremium: planId !== 'free',
                plan: planId // Easy access field
            };

            // Add payment history if provided
            if (paymentDetails) {
                updateData.paymentHistory = arrayUnion(paymentDetails);
            }

            await updateDoc(userRef, updateData);
            console.log('User subscription updated successfully');
        } catch (error) {
            console.error('Error updating user subscription:', error);
            throw error;
        }
    }

    async logFailedPayment(uid: string, paymentDetails: PaymentDetails) {
        try {
            const userRef = doc(db, 'users', uid);
            await updateDoc(userRef, {
                paymentHistory: arrayUnion(paymentDetails)
            });
        } catch (error) {
            console.error('Error logging failed payment:', error);
            // Don't throw here to avoid disrupting the UI flow too much
        }
    }

    async getUserProfile(uid: string) {
        try {
            const userRef = doc(db, 'users', uid);
            const docSnap = await getDoc(userRef);
            if (docSnap.exists()) {
                return docSnap.data();
            }
            return null;
        } catch (error) {
            console.error('Error fetching user profile:', error);
            throw error;
        }
    }
}

export const userService = new UserService();
