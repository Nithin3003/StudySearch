import { useState, useEffect } from 'react';
import { useAuth } from '../../lib/auth-context';
import { useNavigate } from 'react-router-dom';
import { Mail, CheckCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function VerifyEmail() {
    const { user, sendVerificationEmail } = useAuth();
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (user?.emailVerified) {
            navigate('/');
        }

        // Poll for verification status
        const interval = setInterval(async () => {
            if (user) {
                await user.reload();
                if (user.emailVerified) {
                    navigate('/');
                }
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [user, navigate]);

    const handleResend = async () => {
        setSending(true);
        try {
            await sendVerificationEmail();
            setSent(true);
            setTimeout(() => setSent(false), 5000);
        } catch (error) {
            console.error("Error sending verification email", error);
        } finally {
            setSending(false);
        }
    };

    if (!user) {
        navigate('/sign-in');
        return null;
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center"
            >
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 mb-6">
                    <Mail className="h-8 w-8 text-blue-600" />
                </div>

                <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
                    Check your email
                </h2>

                <p className="text-gray-600 mb-8">
                    We sent a verification link to <span className="font-semibold text-gray-900">{user.email}</span>.
                    Please click the link to verify your account.
                </p>

                <div className="space-y-4">
                    <button
                        onClick={handleResend}
                        disabled={sending || sent}
                        className="w-full flex items-center justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
                    >
                        {sending ? (
                            <RefreshCw className="h-5 w-5 animate-spin mr-2" />
                        ) : sent ? (
                            <CheckCircle className="h-5 w-5 mr-2" />
                        ) : (
                            <Mail className="h-5 w-5 mr-2" />
                        )}
                        {sending ? 'Sending...' : sent ? 'Email Sent!' : 'Resend Verification Email'}
                    </button>

                    <button
                        onClick={() => window.location.reload()}
                        className="w-full flex items-center justify-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    >
                        I've verified my email
                        <ArrowRight className="h-4 w-4 ml-2" />
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
