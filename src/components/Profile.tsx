import { useState } from 'react';
import { useAuth } from '../lib/auth-context';
import SidebarLayout from './SidebarLayout';
import { Loader2, User, Mail, Calendar, Clock, History, Search, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { searchService } from '../services/search-service';
import { SearchHistoryItem } from '../types';

function UserProfile() {
  const { user, loading, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const fetchHistory = async () => {
    if (user) {
      setLoadingHistory(true);
      try {
        const data = await searchService.getSearchHistory(user.uid);
        setHistory(data);
      } catch (error) {
        console.error('Failed to fetch history:', error);
      } finally {
        setLoadingHistory(false);
      }
    }
  };

  if (loading) {
    return (
      <SidebarLayout sidebarPosition="left">
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center"
          >
            <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
            <span className="ml-2 text-gray-600">Loading user profile...</span>
          </motion.div>
        </div>
      </SidebarLayout>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <SidebarLayout sidebarPosition="left">
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-2xl font-bold text-gray-800">Not Authenticated</h1>
            <p className="text-gray-600">Please sign in to view your profile</p>
          </motion.div>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout sidebarPosition="left">
      <div className="flex flex-col min-h-screen bg-gray-50">
        {/* Main content */}
        <main className="flex-grow pt-6 pb-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white shadow-lg rounded-lg overflow-hidden"
            >
              {/* Profile Header with Avatar */}
              <div className="relative bg-gradient-to-r from-indigo-500 to-purple-600 p-6 sm:p-8 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row items-center">
                  <div className="relative group">
                    {user.photoURL ? (
                      <motion.img
                        src={user.photoURL}
                        alt={user.displayName || 'User'}
                        className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-md"
                        whileHover={{ scale: 1.05 }}
                      />
                    ) : (
                      <div className="h-24 w-24 rounded-full bg-white flex items-center justify-center border-4 border-white shadow-md">
                        <User className="h-12 w-12 text-indigo-500" />
                      </div>
                    )}
                  </div>
                  <div className="mt-4 sm:mt-0 sm:ml-6 text-center sm:text-left">
                    <h1 className="text-2xl font-bold text-white">
                      {user.displayName || 'User'}
                    </h1>
                    <p className="text-indigo-100">{user.email}</p>
                  </div>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="flex border-b border-gray-200">
                <motion.button
                  whileHover={{ backgroundColor: 'rgba(79, 70, 229, 0.1)' }}
                  onClick={() => setActiveTab('profile')}
                  className={`flex-1 py-4 font-medium text-center transition-colors ${activeTab === 'profile'
                    ? 'text-indigo-600 border-b-2 border-indigo-500'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  Profile Information
                </motion.button>
                <motion.button
                  whileHover={{ backgroundColor: 'rgba(79, 70, 229, 0.1)' }}
                  onClick={() => {
                    setActiveTab('history');
                    fetchHistory();
                  }}
                  className={`flex-1 py-4 font-medium text-center transition-colors ${activeTab === 'history'
                    ? 'text-indigo-600 border-b-2 border-indigo-500'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  Search History
                </motion.button>
              </div>

              <AnimatePresence mode="wait">
                {activeTab === 'profile' && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="p-6 sm:p-8">
                      <h2 className="text-lg font-medium text-gray-900 mb-4">User Information</h2>

                      <div className="space-y-4">
                        <motion.div
                          className="flex items-center p-3 rounded-lg hover:bg-gray-50"
                          whileHover={{ scale: 1.01 }}
                        >
                          <User className="h-5 w-5 text-indigo-500 mr-2" />
                          <span className="text-gray-600 w-32">Name:</span>
                          <span className="font-medium">{user.displayName || 'Not provided'}</span>
                        </motion.div>

                        <motion.div
                          className="flex items-center p-3 rounded-lg hover:bg-gray-50"
                          whileHover={{ scale: 1.01 }}
                        >
                          <Mail className="h-5 w-5 text-indigo-500 mr-2" />
                          <span className="text-gray-600 w-32">Email:</span>
                          <span className="font-medium">{user.email || 'Not provided'}</span>
                        </motion.div>

                        <motion.div
                          className="flex items-center p-3 rounded-lg hover:bg-gray-50"
                          whileHover={{ scale: 1.01 }}
                        >
                          <Calendar className="h-5 w-5 text-indigo-500 mr-2" />
                          <span className="text-gray-600 w-32">Joined On:</span>
                          <span className="font-medium">
                            {user.metadata.creationTime
                              ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })
                              : 'Not available'}
                          </span>
                        </motion.div>

                        <motion.div
                          className="flex items-center p-3 rounded-lg hover:bg-gray-50"
                          whileHover={{ scale: 1.01 }}
                        >
                          <Clock className="h-5 w-5 text-indigo-500 mr-2" />
                          <span className="text-gray-600 w-32">Last Sign In:</span>
                          <span className="font-medium">
                            {user.metadata.lastSignInTime
                              ? new Date(user.metadata.lastSignInTime).toLocaleString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                              : 'Never'}
                          </span>
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'history' && (
                  <motion.div
                    key="history"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="p-6 sm:p-8">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-medium text-gray-900">Recent Search History</h2>
                        <button
                          onClick={fetchHistory}
                          className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center"
                        >
                          <History className="h-4 w-4 mr-1" />
                          Refresh
                        </button>
                      </div>

                      {loadingHistory ? (
                        <div className="flex justify-center py-8">
                          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
                        </div>
                      ) : history.length > 0 ? (
                        <div className="space-y-3">
                          {history.map((item) => (
                            <motion.div
                              key={item.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                            >
                              <div className="flex items-center">
                                <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center mr-4">
                                  <Search className="h-5 w-5 text-indigo-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{item.query}</p>
                                  <p className="text-xs text-gray-500 flex items-center mt-1">
                                    <Clock className="h-3 w-3 mr-1" />
                                    {new Date(item.timestamp).toLocaleString()}
                                  </p>
                                </div>
                              </div>
                              <a
                                href={`/?q=${encodeURIComponent(item.query)}`}
                                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                                title="Search again"
                              >
                                <ExternalLink className="h-5 w-5" />
                              </a>
                            </motion.div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                          <History className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-500 font-medium">No search history found</p>
                          <p className="text-gray-400 text-sm mt-1">Your recent searches will appear here</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </main>
      </div>
    </SidebarLayout>
  );
}

export default UserProfile;