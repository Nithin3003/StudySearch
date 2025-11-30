import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import { Menu, X, Search, Home, MessageSquare, User, Settings, ArrowLeft, ChevronLeft, CreditCard, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Notifications from './Notifications';

interface NavbarProps {
  showBackButton?: boolean;
  onBack?: () => void;
  position?: 'left' | 'right';
}

export default function Navbar({ showBackButton = false, onBack, position = 'left' }: NavbarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, signOut, isAdmin, searchCount, isPremium } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleExpanded = () => setIsExpanded(!isExpanded);
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const sidebarWidth = isExpanded ? 'w-64' : 'w-20';
  const positionClasses = position === 'left' ? 'left-0' : 'right-0';

  // Handle sign in
  const handleSignIn = () => {
    navigate('/sign-in');
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.nav
        initial={{ x: position === 'left' ? -300 : 300 }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className={`hidden md:flex fixed ${positionClasses} top-0 h-full ${sidebarWidth} ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-xl border-r border-gray-200' : 'bg-white/90 backdrop-blur-sm shadow-lg border-r border-gray-100'
          } z-40 transition-all duration-300 flex-col cursor-pointer`}
        onClick={() => !isExpanded && setIsExpanded(true)}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {isExpanded ? (
              <Link to="/" className="flex items-center group" onClick={(e) => e.stopPropagation()}>
                <motion.div
                  whileHover={{ rotate: 10, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center"
                >
                  <Search className="h-6 w-6 text-white" />
                </motion.div>
                <span className="ml-3 text-lg font-bold text-gray-800 tracking-tight">SearchCenter</span>
              </Link>
            ) : (
              <div className="flex items-center justify-center mx-auto">
                <motion.div
                  whileHover={{ rotate: 10, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center"
                >
                  <Search className="h-7 w-7 text-white" />
                </motion.div>
              </div>
            )}

            {isExpanded && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleExpanded();
                }}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
            )}
          </div>

          {showBackButton && onBack && isExpanded && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onBack();
              }}
              className="mt-3 flex items-center w-full p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              <span className="text-sm">Back</span>
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <div className="flex-1 p-4 space-y-3">
          <SidebarNavItem
            to="/"
            icon={Home}
            label="Home"
            isActive={location.pathname === '/'}
            isExpanded={isExpanded}
          />

          <SidebarNavItem
            to="/pricing"
            icon={CreditCard}
            label="Pricing"
            isActive={location.pathname === '/pricing'}
            isExpanded={isExpanded}
          />

          {/* Only show these links if user is signed in */}
          {isAuthenticated && (
            <>
              {isAdmin ? (
                <SidebarNavItem
                  to="/admin"
                  icon={Settings}
                  label="Admin"
                  isActive={location.pathname === '/admin'}
                  isExpanded={isExpanded}
                />
              ) : (
                <SidebarNavItem
                  to="/feedback"
                  icon={MessageSquare}
                  label="Feedback"
                  isActive={location.pathname === '/feedback'}
                  isExpanded={isExpanded}
                />
              )}

              <SidebarNavItem
                to="/user"
                icon={User}
                label="Profile"
                isActive={location.pathname === '/user'}
                isExpanded={isExpanded}
              />
            </>
          )}
        </div>

        {/* User Section */}
        <div className="p-4 border-t border-gray-200">
          {isAuthenticated ? (
            isExpanded ? (
              <div className="flex flex-col space-y-3" onClick={(e) => e.stopPropagation()}>
                {/* Credits Display */}
                <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                  <div className="flex items-center text-sm text-gray-600">
                    <Zap className={`w-4 h-4 mr-2 ${isPremium ? 'text-yellow-500' : 'text-gray-400'}`} />
                    <span>{isPremium ? 'Premium' : 'Free Plan'}</span>
                  </div>
                  <span className="text-xs font-medium bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                    {searchCount} searches
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-full h-full p-2 text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {user?.displayName || 'User'}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${user?.plan === 'unlimited' ? 'bg-purple-100 text-purple-700' :
                          user?.plan === 'pro' ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-700'
                        }`}>
                        {user?.plan ? user.plan.charAt(0).toUpperCase() + user.plan.slice(1) : 'Free'}
                      </span>
                    </div>
                    {user?.plan === 'free' && (
                      <Link to="/pricing" className="text-[10px] text-blue-600 hover:underline block mt-0.5">
                        Upgrade Plan
                      </Link>
                    )}
                  </div>
                  <Notifications />
                </div>
                <button onClick={signOut} className="w-full text-xs text-red-600 hover:underline text-left pl-1">Sign Out</button>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-3" onClick={(e) => e.stopPropagation()}>
                <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden relative group">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-full h-full p-2 text-gray-500" />
                  )}
                  {isPremium && (
                    <div className="absolute bottom-0 right-0 bg-yellow-400 rounded-full p-1 border-2 border-white">
                      <Zap className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <Notifications />
              </div>
            )
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleSignIn();
              }}
              className={`w-full flex items-center justify-center space-x-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors ${!isExpanded ? 'px-3' : ''
                }`}
            >
              <User className="h-5 w-5" />
              {isExpanded && <span className="font-medium">Sign In</span>}
            </button>
          )}
        </div>
      </motion.nav>

      {/* Mobile Top Bar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className={`md:hidden fixed w-full top-0 z-40 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200' : 'bg-white/90 backdrop-blur-sm shadow-sm'
          } transition-all duration-300`}
      >
        <div className="px-4 py-3">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center">
              <motion.div
                whileHover={{ rotate: 10, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center"
              >
                <Search className="h-5 w-5 text-white" />
              </motion.div>
              <span className="ml-3 text-lg font-bold text-gray-800">SearchCenter</span>
            </Link>

            {/* User and Menu */}
            <div className="flex items-center space-x-3">
              {isAuthenticated ? (
                <>
                  <Notifications />
                  <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-full h-full p-2 text-gray-500" />
                    )}
                  </div>
                </>
              ) : (
                <button
                  onClick={handleSignIn}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
                >
                  Sign In
                </button>
              )}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={toggleMobileMenu}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="fixed top-[64px] left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-lg z-30 md:hidden"
          >
            <div className="px-4 py-3 space-y-1">
              <MobileNavItem
                to="/"
                icon={Home}
                label="Home"
                isActive={location.pathname === '/'}
                onClick={() => setIsMobileMenuOpen(false)}
              />

              <MobileNavItem
                to="/pricing"
                icon={CreditCard}
                label="Pricing"
                isActive={location.pathname === '/pricing'}
                onClick={() => setIsMobileMenuOpen(false)}
              />

              {/* Only show these links if user is signed in */}
              {isAuthenticated && (
                <>
                  {isAdmin ? (
                    <MobileNavItem
                      to="/admin"
                      icon={Settings}
                      label="Admin Panel"
                      isActive={location.pathname === '/admin'}
                      onClick={() => setIsMobileMenuOpen(false)}
                    />
                  ) : (
                    <MobileNavItem
                      to="/feedback"
                      icon={MessageSquare}
                      label="Feedback"
                      isActive={location.pathname === '/feedback'}
                      onClick={() => setIsMobileMenuOpen(false)}
                    />
                  )}

                  <MobileNavItem
                    to="/user"
                    icon={User}
                    label="Profile"
                    isActive={location.pathname === '/user'}
                    onClick={() => setIsMobileMenuOpen(false)}
                  />
                  <button
                    onClick={() => {
                      signOut();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex w-full items-center px-3 py-3 rounded-lg text-base font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <User className="h-5 w-5 mr-3 text-current" />
                    Sign Out
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Sidebar navigation item component
const SidebarNavItem = ({ to, icon: Icon, label, isActive, isExpanded }: {
  to: string;
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  isExpanded: boolean;
}) => (
  <Link
    to={to}
    onClick={(e) => e.stopPropagation()}
    className={`relative flex items-center ${isExpanded ? 'px-4 py-3' : 'justify-center p-4'} rounded-xl transition-all duration-200 group ${isActive
      ? 'bg-blue-50 text-blue-600 shadow-sm'
      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      }`}
    title={!isExpanded ? label : undefined}
  >
    <Icon className={`${isExpanded ? 'h-5 w-5' : 'h-6 w-6'} ${isActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-gray-700'} ${isExpanded ? 'mr-3' : ''}`} />
    {isExpanded && (
      <span className="text-sm font-medium">{label}</span>
    )}
    {isActive && (
      <motion.div
        layoutId="sidebar-active-indicator"
        className={`absolute ${isExpanded ? 'left-0 top-0 bottom-0 w-1' : 'right-0 top-0 bottom-0 w-1'} bg-blue-600 rounded-r-full`}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
    )}
    {!isExpanded && (
      <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
        {label}
      </div>
    )}
  </Link>
);

// Mobile navigation item component
const MobileNavItem = ({ to, icon: Icon, label, isActive, onClick }: {
  to: string;
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}) => (
  <Link
    to={to}
    onClick={onClick}
    className={`flex items-center px-3 py-3 rounded-lg text-base font-medium transition-colors ${isActive
      ? 'bg-blue-50 text-blue-600 border border-blue-200'
      : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
      }`}
  >
    <Icon className="h-5 w-5 mr-3 text-current" />
    {label}
  </Link>
);