import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowLeft, Users, Zap, Shield } from 'lucide-react';
import AuthForm from './AuthForm';

const AuthPage = () => {
  const features = [
    {
      icon: Search,
      title: 'Advanced Search',
      description: 'Search across millions of code repositories with intelligent filters'
    },
    {
      icon: Users,
      title: 'Developer Community',
      description: 'Connect with developers and discover trending projects'
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Get instant results with our optimized search algorithms'
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your search history and preferences are kept private'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="w-full py-4 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2 group">
            <ArrowLeft className="h-5 w-5 text-gray-600 group-hover:text-gray-800 transition-colors" />
            <Search className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold text-gray-800">SearchCenter</span>
          </Link>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left Side - Features */}
        <div className="hidden lg:flex lg:w-1/2 p-12 items-center justify-center">
          <div className="w-full max-w-lg">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl font-bold text-gray-900 mb-6">
                Welcome to SearchCenter
              </h1>
              <p className="text-xl font-semibold text-gray-700 mb-12 tracking-wide leading-relaxed">
                The ultimate platform for developers to search, discover, and explore code across the web.
              </p>
            </motion.div>

            <div className="space-y-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                  className="flex items-start space-x-4"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <feature.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side - Authentication */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <AuthForm />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-6 px-4 text-center text-sm font-medium text-gray-600">
        <p>&copy; 2025 SearchCenter. Built for developers, by developers.</p>
      </footer>
    </div>
  );
};

export default AuthPage;
