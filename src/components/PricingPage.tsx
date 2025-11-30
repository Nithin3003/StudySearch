import React, { useState } from 'react';
import { Check, X, Zap, Infinity, Users, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import { paymentService } from '../services/paymentService';
import { userService } from '../services/userService';
import { toast } from 'react-hot-toast';

const PricingPage = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [processingPlan, setProcessingPlan] = useState<string | null>(null);

    const plans = [
        {
            id: 'free',
            name: "Free",
            price: 0,
            yearlyPrice: 0,
            color: "gray",
            icon: Users,
            tagline: "Get started with basic search",
            searches: {
                perWeek: 10,
                perMonth: 40,
                perDay: 2
            },
            features: {
                github: { enabled: true, results: 15, note: "Limited results" },
                youtube: { enabled: false },
                papers: { enabled: false },
                datasets: { enabled: false },
                extras: [
                    { name: "Basic search filters", included: true },
                    { name: "Search history (7 days)", included: true },
                    { name: "Email support", included: false },
                    { name: "API access", included: false },
                    { name: "Export results", included: false }
                ]
            },
            ideal: "Individuals & students exploring the platform"
        },
        {
            id: 'pro',
            name: "Pro",
            price: 29,
            yearlyPrice: 290,
            color: "blue",
            icon: Zap,
            tagline: "Everything you need to research effectively",
            popular: true,
            searches: {
                perWeek: 50,
                perMonth: 200,
                perDay: 10
            },
            features: {
                github: { enabled: true, results: 50, note: "Enhanced results" },
                youtube: { enabled: true, results: 30, note: "Full access" },
                papers: { enabled: true, results: 30, note: "All academic sources" },
                datasets: { enabled: true, results: 20, note: "Multiple repositories" },
                extras: [
                    { name: "Advanced search filters", included: true },
                    { name: "Search history (90 days)", included: true },
                    { name: "Priority email support", included: true },
                    { name: "Basic API access (1,000 calls/mo)", included: true },
                    { name: "Export results (CSV, JSON)", included: true },
                    { name: "Custom search templates", included: true },
                    { name: "Search scheduling", included: true }
                ]
            },
            ideal: "Researchers, developers, and content creators"
        },
        {
            id: 'unlimited',
            name: "Unlimited",
            price: 89,
            yearlyPrice: 890,
            color: "purple",
            icon: Infinity,
            tagline: "Unlimited searches for power users",
            searches: {
                perWeek: "Unlimited",
                perMonth: "Unlimited",
                perDay: "Unlimited"
            },
            features: {
                github: { enabled: true, results: 100, note: "Maximum results" },
                youtube: { enabled: true, results: 100, note: "Maximum results" },
                papers: { enabled: true, results: 100, note: "All sources + preprints" },
                datasets: { enabled: true, results: 100, note: "All repositories" },
                extras: [
                    { name: "All Pro features", included: true },
                    { name: "Unlimited search history", included: true },
                    { name: "24/7 priority support", included: true },
                    { name: "Full API access (unlimited)", included: true },
                    { name: "Bulk export & download", included: true },
                    { name: "Custom integrations", included: true },
                    { name: "Dedicated account manager", included: true },
                    { name: "White-label options", included: true },
                    { name: "Team collaboration (5 users)", included: true }
                ]
            },
            ideal: "Teams, enterprises, and heavy research users"
        }
    ];

    const additionalFeatures = [
        {
            category: "Search Sources",
            items: [
                { name: "GitHub Repositories", free: "✓ (15 results)", pro: "✓ (50 results)", unlimited: "✓ (100 results)" },
                { name: "YouTube Videos", free: "✗", pro: "✓ (30 results)", unlimited: "✓ (100 results)" },
                { name: "Academic Papers", free: "✗", pro: "✓ (30 results)", unlimited: "✓ (100 results)" },
                { name: "Datasets", free: "✗", pro: "✓ (20 results)", unlimited: "✓ (100 results)" },
                { name: "Additional Sources*", free: "✗", pro: "Coming Soon", unlimited: "Coming Soon" }
            ]
        },
        {
            category: "Search Capabilities",
            items: [
                { name: "Basic Filters", free: "✓", pro: "✓", unlimited: "✓" },
                { name: "Advanced Filters", free: "✗", pro: "✓", unlimited: "✓" },
                { name: "Boolean Search", free: "✗", pro: "✓", unlimited: "✓" },
                { name: "Search Scheduling", free: "✗", pro: "✓", unlimited: "✓" },
                { name: "Saved Searches", free: "3", pro: "50", unlimited: "Unlimited" }
            ]
        },
        {
            category: "Data & Export",
            items: [
                { name: "Search History", free: "7 days", pro: "90 days", unlimited: "Unlimited" },
                { name: "Export Formats", free: "✗", pro: "CSV, JSON", unlimited: "CSV, JSON, XML, PDF" },
                { name: "Bulk Download", free: "✗", pro: "✗", unlimited: "✓" },
                { name: "API Access", free: "✗", pro: "1K calls/mo", unlimited: "Unlimited" }
            ]
        },
        {
            category: "Support & Collaboration",
            items: [
                { name: "Email Support", free: "✗", pro: "Priority", unlimited: "24/7 Priority" },
                { name: "Team Members", free: "1", pro: "1", unlimited: "5" },
                { name: "Shared Workspaces", free: "✗", pro: "✗", unlimited: "✓" },
                { name: "Account Manager", free: "✗", pro: "✗", unlimited: "✓" }
            ]
        }
    ];

    const getColorClasses = (color: string) => {
        const colors: Record<string, string> = {
            gray: "border-gray-300 bg-gray-50",
            blue: "border-blue-500 bg-blue-50 ring-2 ring-blue-500",
            purple: "border-purple-500 bg-purple-50"
        };
        return colors[color] || colors.gray;
    };

    const getButtonClasses = (color: string) => {
        const colors: Record<string, string> = {
            gray: "bg-gray-600 hover:bg-gray-700",
            blue: "bg-blue-600 hover:bg-blue-700",
            purple: "bg-purple-600 hover:bg-purple-700"
        };
        return colors[color] || colors.gray;
    };

    const handleSubscribe = async (plan: any) => {
        if (plan.price === 0) {
            toast.success("You are already on the Free plan!");
            return;
        }

        if (!isAuthenticated) {
            toast.error("Please sign in to subscribe");
            navigate('/sign-in');
            return;
        }

        try {
            setProcessingPlan(plan.id);
            const price = billingCycle === 'monthly' ? plan.price : plan.yearlyPrice;

            // Create order
            const order = await paymentService.createOrder(price);

            // Initialize payment
            await paymentService.initializePayment(
                order,
                {
                    name: user?.displayName || 'User',
                    email: user?.email || '',
                },
                async (response) => {
                    console.log('Payment success:', response);

                    try {
                        await userService.updateUserSubscription(
                            user!.uid,
                            plan.id,
                            billingCycle,
                            {
                                orderId: response.razorpay_order_id,
                                paymentId: response.razorpay_payment_id,
                                signature: response.razorpay_signature,
                                amount: price,
                                currency: 'INR',
                                status: 'success',
                                timestamp: new Date().toISOString()
                            }
                        );
                        toast.success(`Successfully subscribed to ${plan.name} plan!`);
                    } catch (err) {
                        console.error('Failed to update subscription:', err);
                        toast.error('Payment successful but failed to update subscription. Please contact support.');
                    }

                    setProcessingPlan(null);
                },
                async (error) => {
                    console.error('Payment failed:', error);

                    // Log failed payment
                    if (user) {
                        await userService.logFailedPayment(user.uid, {
                            orderId: order.id,
                            paymentId: error.metadata?.payment_id || 'unknown',
                            amount: price,
                            currency: 'INR',
                            status: 'failed',
                            timestamp: new Date().toISOString()
                        });
                    }

                    toast.error(`Payment failed: ${error.description || 'Please try again.'}`);
                    setProcessingPlan(null);
                }
            );
        } catch (error) {
            console.error('Subscription error:', error);
            toast.error('Something went wrong. Please try again.');
            setProcessingPlan(null);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            {/* Back Button */}
            <div className="max-w-7xl mx-auto px-6 pt-6">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
                >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Back to Search
                </button>
            </div>

            <div className="max-w-7xl mx-auto p-6 pb-20">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold text-gray-900 mb-4">
                        Choose Your Search Plan
                    </h1>
                    <p className="text-xl text-gray-600 mb-8">
                        Unlock powerful search across GitHub, YouTube, Academic Papers & Datasets
                    </p>

                    {/* Billing Toggle */}
                    <div className="flex items-center justify-center gap-4 mb-8">
                        <span className={`text-lg ${billingCycle === 'monthly' ? 'font-bold text-gray-900' : 'text-gray-500'}`}>
                            Monthly
                        </span>
                        <button
                            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                            className="relative w-16 h-8 bg-blue-600 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${billingCycle === 'yearly' ? 'translate-x-9' : 'translate-x-1'
                                }`} />
                        </button>
                        <span className={`text-lg ${billingCycle === 'yearly' ? 'font-bold text-gray-900' : 'text-gray-500'}`}>
                            Yearly
                        </span>
                        <span className="ml-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                            Save 17%
                        </span>
                    </div>
                </div>

                {/* Pricing Cards */}
                <div className="grid md:grid-cols-3 gap-8 mb-16">
                    {plans.map((plan, idx) => {
                        const Icon = plan.icon;
                        const displayPrice = billingCycle === 'monthly' ? plan.price : plan.yearlyPrice;
                        const isProcessing = processingPlan === plan.id;

                        return (
                            <div
                                key={idx}
                                className={`relative rounded-2xl border-2 p-8 transition-all hover:shadow-2xl flex flex-col ${getColorClasses(plan.color)}`}
                            >
                                {plan.popular && (
                                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 px-4 py-1 bg-blue-600 text-white text-sm font-bold rounded-full shadow-md">
                                        MOST POPULAR
                                    </div>
                                )}

                                <div className="flex items-center gap-3 mb-4">
                                    <Icon className={`w-8 h-8 ${plan.color === 'gray' ? 'text-gray-700' : plan.color === 'blue' ? 'text-blue-600' : 'text-purple-600'}`} />
                                    <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                                </div>

                                <p className="text-gray-600 mb-6 min-h-[48px]">{plan.tagline}</p>

                                <div className="mb-6">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-5xl font-bold text-gray-900">
                                            ₹{displayPrice}
                                        </span>
                                        {plan.price > 0 && (
                                            <span className="text-gray-600">
                                                /{billingCycle === 'monthly' ? 'mo' : 'yr'}
                                            </span>
                                        )}
                                    </div>
                                    {billingCycle === 'yearly' && plan.price > 0 && (
                                        <p className="text-sm text-green-600 mt-2 font-medium">
                                            Billed ₹{plan.yearlyPrice} yearly
                                        </p>
                                    )}
                                </div>

                                <button
                                    onClick={() => handleSubscribe(plan)}
                                    disabled={isProcessing}
                                    className={`w-full py-3 px-6 rounded-xl text-white font-bold text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg mb-8 ${getButtonClasses(plan.color)} ${isProcessing ? 'opacity-75 cursor-not-allowed' : ''}`}
                                >
                                    {isProcessing ? 'Processing...' : plan.price === 0 ? 'Get Started' : 'Subscribe Now'}
                                </button>

                                <div className="space-y-4 flex-grow">
                                    <p className="font-semibold text-gray-900 border-b border-gray-200 pb-2">
                                        Search Limits:
                                    </p>
                                    <ul className="space-y-2 text-sm text-gray-600">
                                        <li className="flex items-center">
                                            <Check className="w-4 h-4 mr-2 text-green-500" />
                                            {plan.searches.perDay} searches / day
                                        </li>
                                        <li className="flex items-center">
                                            <Check className="w-4 h-4 mr-2 text-green-500" />
                                            {plan.searches.perMonth} searches / month
                                        </li>
                                    </ul>

                                    <p className="font-semibold text-gray-900 border-b border-gray-200 pb-2 pt-2">
                                        Features:
                                    </p>
                                    <ul className="space-y-3">
                                        {Object.entries(plan.features).map(([key, value]: [string, any]) => {
                                            if (key === 'extras') return null;
                                            if (!value.enabled) return (
                                                <li key={key} className="flex items-center text-gray-400">
                                                    <X className="w-4 h-4 mr-2" />
                                                    <span className="capitalize">{key}</span>
                                                </li>
                                            );
                                            return (
                                                <li key={key} className="flex items-center text-gray-700">
                                                    <Check className="w-4 h-4 mr-2 text-green-500" />
                                                    <span className="capitalize">{key}</span>
                                                    {value.results && <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full ml-2">Top {value.results}</span>}
                                                </li>
                                            );
                                        })}

                                        {plan.features.extras.map((extra: any, i: number) => (
                                            <li key={`extra-${i}`} className={`flex items-center ${extra.included ? 'text-gray-700' : 'text-gray-400'}`}>
                                                {extra.included ? (
                                                    <Check className="w-4 h-4 mr-2 text-green-500" />
                                                ) : (
                                                    <X className="w-4 h-4 mr-2" />
                                                )}
                                                {extra.name}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Feature Comparison Table */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="p-8 bg-gray-50 border-b border-gray-100">
                        <h2 className="text-3xl font-bold text-gray-900 text-center">Compare Plans</h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-white">
                                    <th className="p-6 text-left text-gray-500 font-medium w-1/4">Features</th>
                                    <th className="p-6 text-center text-gray-900 font-bold w-1/4">Free</th>
                                    <th className="p-6 text-center text-blue-600 font-bold w-1/4">Pro</th>
                                    <th className="p-6 text-center text-purple-600 font-bold w-1/4">Unlimited</th>
                                </tr>
                            </thead>
                            <tbody>
                                {additionalFeatures.map((section, sIdx) => (
                                    <React.Fragment key={sIdx}>
                                        <tr className="bg-gray-50">
                                            <td colSpan={4} className="p-4 px-6 font-bold text-gray-900 text-sm uppercase tracking-wider">
                                                {section.category}
                                            </td>
                                        </tr>
                                        {section.items.map((item, iIdx) => (
                                            <tr key={iIdx} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                                <td className="p-6 text-gray-700 font-medium">{item.name}</td>
                                                <td className="p-6 text-center text-gray-600">{item.free}</td>
                                                <td className="p-6 text-center text-gray-900 font-medium bg-blue-50/30">{item.pro}</td>
                                                <td className="p-6 text-center text-gray-900 font-medium bg-purple-50/30">{item.unlimited}</td>
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PricingPage;
