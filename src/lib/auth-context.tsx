import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  User,
  onAuthStateChanged,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, onSnapshot, setDoc, updateDoc, increment } from 'firebase/firestore';

export type PlanType = 'free' | 'pro' | 'unlimited';

export interface UserSubscription {
  planId: PlanType;
  status: 'active' | 'cancelled' | 'expired';
  startDate: string;
  endDate?: string;
  billingCycle: 'monthly' | 'yearly';
}

type AuthContextType = {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isPremium: boolean;
  plan: PlanType;
  subscription: UserSubscription | null;
  searchCount: number;
  signInWithGoogle: () => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  incrementSearchCount: () => Promise<void>;
  upgradeToPremium: () => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  checkSearchLimit: () => boolean;
  getSearchLimit: () => number | 'Unlimited';
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [plan, setPlan] = useState<PlanType>('free');
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [searchCount, setSearchCount] = useState(0);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        // Reference to the user document
        const userRef = doc(db, 'users', currentUser.uid);

        // Listen for real-time updates to the user document
        const unsubscribeSnapshot = onSnapshot(userRef, async (docSnapshot) => {
          if (docSnapshot.exists()) {
            const data = docSnapshot.data();
            setIsPremium(data.isPremium || false);
            setPlan(data.plan || 'free');
            setSubscription(data.subscription || null);
            setSearchCount(data.searchCount || 0);
          } else {
            // Create user document if it doesn't exist
            // This might happen if sign up failed to create doc but auth succeeded, 
            // or for existing users who don't have a doc yet.
            await setDoc(userRef, {
              email: currentUser.email,
              displayName: currentUser.displayName || currentUser.email?.split('@')[0],
              photoURL: currentUser.photoURL,
              isPremium: false,
              plan: 'free',
              searchCount: 0,
              createdAt: new Date().toISOString()
            });
            setIsPremium(false);
            setPlan('free');
            setSearchCount(0);
          }
          setLoading(false);
        });

        return () => {
          unsubscribeSnapshot();
        };
      } else {
        setIsPremium(false);
        setPlan('free');
        setSubscription(null);
        setSearchCount(0);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Error signing in with Google", error);
      throw error;
    }
  };

  const signUpWithEmail = async (email: string, password: string) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Send verification email
      await sendEmailVerification(user);

      // Create user document
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        displayName: user.email?.split('@')[0],
        photoURL: user.photoURL,
        isPremium: false,
        plan: 'free',
        searchCount: 0,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error signing up with email", error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error("Error signing in with email", error);
      throw error;
    }
  };

  const sendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  const incrementSearchCount = async () => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, {
      searchCount: increment(1)
    });
  };

  const upgradeToPremium = async () => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, {
      isPremium: true,
      plan: 'pro' // Default upgrade to pro for now, though this should be handled by payment flow
    });
  };

  const getSearchLimit = (): number | 'Unlimited' => {
    switch (plan) {
      case 'free': return 10;
      case 'pro': return 200;
      case 'unlimited': return 'Unlimited';
      default: return 10;
    }
  };

  const checkSearchLimit = (): boolean => {
    const limit = getSearchLimit();
    if (limit === 'Unlimited') return true;
    return searchCount < limit;
  };

  // Simple admin check - replace with your logic
  const isAdmin = user?.email === 'admin@example.com';

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin,
    isPremium,
    plan,
    subscription,
    searchCount,
    signInWithGoogle,
    signUpWithEmail,
    signInWithEmail,
    signOut,
    incrementSearchCount,
    upgradeToPremium,
    sendVerificationEmail,
    resetPassword,
    checkSearchLimit,
    getSearchLimit
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}