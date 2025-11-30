import { useState, useEffect } from 'react';
import { useAuth } from './lib/auth-context';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, Clock, ChevronDown, FileText } from 'lucide-react';
import SidebarLayout from './components/SidebarLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { SearchResult } from './types';
import { fetchSearchResults } from './services/searchService';
import { fetchQuerySuggestions } from './services/GeminiSuggestions';
import { searchService } from './services/search-service';

import ResultsList from './components/ResultsList';
import FilterBar from './components/FilterBar';
import GitHubDetailsPage from './components/GitHubDetailsPage';
import VideoPlayerPage from './components/VideoPlayerPage';
import SubscriptionModal from './components/SubscriptionModal';

import { Toaster, toast } from 'react-hot-toast';

// Helper function to suggest spelling corrections for common typos
function getSuggestedQuery(query: string): string | null {
  const commonTypos: Record<string, string> = {
    'recommadation': 'recommendation',
    'recommandation': 'recommendation',
    'recomendation': 'recommendation',
    'reccomendation': 'recommendation',
    'algoritm': 'algorithm',
    'algorythm': 'algorithm',
    'machien': 'machine',
    'learing': 'learning',
    'programing': 'programming',
    'developement': 'development',
    'authentification': 'authentication',
    'databse': 'database',
    'framwork': 'framework',
    'librairy': 'library',
    'repositry': 'repository',
  };

  const lowerQuery = query.toLowerCase();

  // Check for direct typo matches
  for (const [typo, correction] of Object.entries(commonTypos)) {
    if (lowerQuery.includes(typo)) {
      return query.replace(new RegExp(typo, 'gi'), correction);
    }
  }

  return null;
}

function App() {
  const { user, loading: authLoading, isAuthenticated, incrementSearchCount, checkSearchLimit } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false); // Track if user has performed a search
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [personalSuggestions, setPersonalSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const [filters, setFilters] = useState({
    language: 'all',
    type: 'all',
    timeRange: 'all',
    repository: 'all',
    sortBy: 'relevance'
  });
  const [error, setError] = useState<string | null>(null);
  const [showReadme] = useState(true);

  // Results tabs above filters
  const [activeTab, setActiveTab] = useState<'repos' | 'videos' | 'datasets' | 'papers'>('repos');

  // Page navigation state
  const [currentPage, setCurrentPage] = useState<'search' | 'github-details' | 'video-player'>('search');
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);

  // Function to render the search bar
  const renderSearchBar = () => (
    <div className="w-full max-w-4xl mx-auto mb-4 relative">
      <div className="flex items-center gap-4">
        {/* SearchCenter Logo - only show in results view */}
        {hasSearched && (
          <div
            onClick={() => {
              setQuery('');
              setResults([]);
              setHasSearched(false);
              setError(null);
            }}
            className="flex items-center space-x-2 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity duration-200"
          >
            <div className="bg-gradient-to-br from-blue-500 to-blue-700 p-2 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200">
              <Search className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight whitespace-nowrap hover:text-blue-600 transition-colors duration-200">
              Search<span className="text-blue-600">Center</span>
            </h1>
          </div>
        )}

        {/* Search Bar */}
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            className="block w-full py-4 pl-12 pr-4 text-lg border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:placeholder-gray-400 shadow-lg hover:shadow-xl transition-all duration-200"
            placeholder="Search for code & solutions..."
            aria-label="Search"
          />
        </div>
      </div>

      {/* Search Suggestions Dropdown */}
      <AnimatePresence>
        {suggestions.length > 0 && showSuggestions && (
          <motion.ul
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`absolute mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden ${hasSearched ? 'left-[200px] right-0' : 'left-0 right-0'}`}
          >
            {suggestions.map((suggestion, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleSuggestionClick(suggestion)}
                className="px-5 py-3 hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-0 flex items-center"
              >
                <Search className="h-4 w-4 text-blue-500 mr-3 flex-shrink-0" />
                <span className="text-gray-800 dark:text-gray-200">{suggestion}</span>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );

  // Results tabs above filters
  const tabOptions = [
    { key: 'repos', label: 'Repos' },
    { key: 'videos', label: 'Videos' },
    { key: 'datasets', label: 'Datasets' },
    { key: 'papers', label: 'Papers' },
  ];

  const renderTabs = () => (
    <div className="flex items-center gap-4 mb-4 justify-center">
      {tabOptions.map(tab => (
        <button
          key={tab.key}
          className={`px-6 py-2 rounded-full text-sm font-medium border transition-colors duration-150 ${activeTab === tab.key
            ? 'bg-blue-600 text-white border-blue-600 shadow'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/20'
            }`}
          onClick={() => setActiveTab(tab.key as any)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  // Effect to re-search when filters or activeTab change
  useEffect(() => {
    if (query && hasSearched) {
      handleSearch(query);
    }
  }, [filters, activeTab]);

  // Handle browser back button for mobile users
  useEffect(() => {
    const handlePopState = () => {
      // If user hits back button while on results page, go to home
      if (hasSearched) {
        setQuery('');
        setResults([]);
        setHasSearched(false);
        setError(null);
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [hasSearched]);

  // Debounce suggestions fetching for both homepage and results page
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim().length >= 2) {
        fetchQuerySuggestions(query).then((fetchedSuggestions) => {
          setSuggestions(fetchedSuggestions);
        }).catch((error) => {
          console.error('Failed to fetch suggestions:', error);
        });
      } else {
        setSuggestions([]);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [query]);

  // Fetch user's search history when component mounts
  useEffect(() => {
    const fetchPersonalSuggestions = async () => {
      if (!isAuthenticated || !user) return;

      try {
        const history = await searchService.getSearchHistory(user.uid);
        // Extract unique queries from history
        const uniqueQueries = [...new Set(history.map(item => item.query))];
        // Take the 5 most recent unique queries
        setPersonalSuggestions(uniqueQueries.slice(0, 5));
      } catch (error) {
        console.error('Failed to fetch search history:', error);
      }
    };

    fetchPersonalSuggestions();
  }, [isAuthenticated, user]);

  // Handle pending search query after login
  useEffect(() => {
    if (isAuthenticated && user) {
      const pendingQuery = sessionStorage.getItem('pendingSearchQuery');
      if (pendingQuery) {
        sessionStorage.removeItem('pendingSearchQuery');
        handleSearch(pendingQuery);
      }
    }
  }, [isAuthenticated, user]);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery || searchQuery.trim().length === 0) {
      setError('Please enter a search query');
      return;
    }

    // Check if user is authenticated before allowing search
    if (!isAuthenticated) {
      sessionStorage.setItem('pendingSearchQuery', searchQuery);
      navigate('/sign-in');
      return;
    }

    // Check if email is verified
    if (user && !user.emailVerified) {
      navigate('/verify-email');
      return;
    }

    // Check search limit
    if (!checkSearchLimit()) {
      setShowSubscriptionModal(true);
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);
    setCurrentPage('search');
    setSelectedResult(null);

    const trimmedQuery = searchQuery.trim();
    const searchTab = activeTab; // Capture current tab

    try {
      let { results: searchResults, errors } = await fetchSearchResults(trimmedQuery, filters, searchTab);

      if (errors && errors.length > 0) {
        errors.forEach(error => {
          toast.error(error, { duration: 5000 });
        });
      }

      // If no results found, try with spelling correction automatically
      if (searchResults.length === 0) {
        const suggestedQuery = getSuggestedQuery(trimmedQuery);

        if (suggestedQuery && suggestedQuery !== trimmedQuery) {
          console.log(`No results for "${trimmedQuery}", trying suggested query: "${suggestedQuery}"`);

          try {
            const { results: correctedResults, errors: correctedErrors } = await fetchSearchResults(suggestedQuery, filters, searchTab);

            if (correctedErrors && correctedErrors.length > 0) {
              correctedErrors.forEach(error => {
                toast.error(error, { duration: 5000 });
              });
            }

            if (correctedResults.length > 0) {
              searchResults = correctedResults;
              setQuery(suggestedQuery); // Update the query to the corrected version
              setError(`Showing results for "${suggestedQuery}" (corrected from "${trimmedQuery}")`);
            }
          } catch (correctionError) {
            console.warn('Correction attempt failed:', correctionError);
          }
        }
      }

      setResults(searchResults);

      if (searchResults.length === 0) {
        // Check for spelling suggestions
        const suggestedQuery = getSuggestedQuery(trimmedQuery);
        let errorMsg = `No results found for "${trimmedQuery}".`;

        if (suggestedQuery) {
          errorMsg += `\n\n💡 Did you mean "${suggestedQuery}"?`;
        }

        errorMsg += '\n\nSuggestions:\n• Try different or more general search terms\n• Check spelling and remove special characters\n• Use broader keywords\n• Try searching in different categories';

        setError(errorMsg);
      }

      // Save search history
      if (user) {
        try {
          await searchService.saveSearchHistory(user.uid, trimmedQuery);
          await incrementSearchCount();

          // Update personal suggestions with the new search
          setPersonalSuggestions(prev => {
            const updated = [trimmedQuery, ...prev.filter(q => q !== trimmedQuery)];
            return updated.slice(0, 5); // Keep only top 5
          });
        } catch (historyError) {
          console.warn('Failed to save search history:', historyError);
        }
      }
    } catch (err: any) {
      console.error('Search failed:', err);
      const errorMessage = err.message || 'Search failed. Please try again.';
      setError(errorMessage);
      setResults([]); // Clear previous results
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    const trimmedSuggestion = suggestion.trim();
    setQuery(trimmedSuggestion);
    setSuggestions([]);
    setShowSuggestions(false);
    handleSearch(trimmedSuggestion);
  };

  // Handlers for card clicks
  const handleGitHubCardClick = (result: SearchResult) => {
    setSelectedResult(result);
    setCurrentPage('github-details');
  };

  const handleVideoCardClick = (result: SearchResult) => {
    setSelectedResult(result);
    setCurrentPage('video-player');
  };

  const handleBackToSearch = () => {
    setCurrentPage('search');
    setSelectedResult(null);
  };

  const handleSaveRepository = (result: SearchResult) => {
    // This would integrate with Firebase in production
    console.log('Saving repository:', result.title);
    // For now, just show a success message
  };

  const handleFilterChange = (type: string, value: string) => {
    if (type === 'reset') {
      setFilters({
        language: 'all',
        type: 'all',
        timeRange: 'all',
        repository: 'all',
        sortBy: 'relevance',
      });
      return;
    }

    setFilters(prev => ({
      ...prev,
      [type]: value,
    }));
  };

  const applyFilters = (results: SearchResult[]) => {
    return results.filter(result => {
      // Apply language filter
      if (filters.language !== 'all' && result.language?.toLowerCase() !== filters.language.toLowerCase()) {
        return false;
      }

      // Apply type filter
      if (filters.type !== 'all' && result.type !== filters.type) {
        return false;
      }

      // Apply repository filter
      if (filters.repository !== 'all' && !result.source.toLowerCase().includes(filters.repository.toLowerCase())) {
        return false;
      }

      // Apply time filter
      if (filters.timeRange !== 'all') {
        const resultDate = new Date(result.timestamp);
        const now = new Date();
        const diffTime = now.getTime() - resultDate.getTime();
        const diffDays = diffTime / (1000 * 60 * 60 * 24);

        switch (filters.timeRange) {
          case 'day':
            if (diffDays > 1) return false;
            break;
          case 'week':
            if (diffDays > 7) return false;
            break;
          case 'month':
            if (diffDays > 30) return false;
            break;
          case 'year':
            if (diffDays > 365) return false;
            break;
        }
      }

      return true;
    });
  };

  // Function to highlight matching text in search results
  const highlightMatchingText = (text: string, query: string) => {
    if (!query.trim() || !text) return text;

    const regex = new RegExp(`(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200">$1</mark>');
  };

  // Re-fetch when filters change and we have a query
  useEffect(() => {
    if (query && query.trim()) {
      handleSearch(query.trim());
    }
  }, [filters]);

  // Filter results by filters only (tab filtering is handled in searchService now)
  const filteredResults = applyFilters(results);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <SidebarLayout sidebarPosition="left">
      <Toaster position="top-right" />
      {currentPage === 'github-details' && selectedResult ? (
        <GitHubDetailsPage
          result={selectedResult}
          onBack={handleBackToSearch}
          onSave={handleSaveRepository}
        />
      ) : currentPage === 'video-player' && selectedResult ? (
        <VideoPlayerPage
          result={selectedResult}
          onBack={handleBackToSearch}
        />
      ) : (
        <div className="flex flex-col min-h-screen bg-gray-50">
          {/* Main content */}
          <main className="flex-grow p-6">
            {!hasSearched ? (
              <div className="flex items-center justify-center min-h-[calc(100vh-96px)]">
                <div className="w-full max-w-2xl px-4">
                  {/* SearchCenter logo */}
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                  >
                    <div className="flex flex-col justify-center items-center">
                      {/* Brand name with logo beside it */}
                      <div className="flex items-center justify-center gap-4 mb-4">
                        {/* Logo with enhanced styling */}
                        <div className="relative">
                          <div className="absolute inset-0 bg-blue-100 rounded-full blur-xl opacity-30"></div>
                          <div className="relative bg-gradient-to-br from-blue-500 to-blue-700 p-3 rounded-2xl shadow-lg">
                            <Search className="h-10 w-10 text-white" />
                          </div>
                        </div>

                        {/* Title beside the logo */}
                        <h1 className="text-5xl font-bold text-gray-900 tracking-tight">
                          Search<span className="text-blue-600">Center</span>
                        </h1>
                      </div>

                      {/* Tagline with improved positioning */}
                      <p className="text-xl font-semibold text-gray-700 tracking-wide leading-relaxed max-w-md">
                        Find code. Build faster. Learn together.
                      </p>
                    </div>
                  </motion.div>

                  {/* Search Bar */}
                  <motion.div
                    className="relative"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", delay: 0.4 }}
                  >
                    {renderSearchBar()}
                  </motion.div>

                  {/* Personal Suggestions (search history) */}
                  {personalSuggestions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className="mt-8"
                    >
                      <h3 className="text-sm font-medium text-gray-500 mb-3">Recent searches:</h3>
                      <div className="flex flex-wrap gap-2">
                        {personalSuggestions.map((item, index) => (
                          <motion.button
                            key={index}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.6 + index * 0.1 }}
                            onClick={() => handleSuggestionClick(item)}
                            className="px-4 py-2 bg-white rounded-full text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center shadow-md"
                          >
                            <Clock className="h-3.5 w-3.5 mr-2 text-blue-500" />
                            {item}
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Quick Suggestion Categories */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6"
                  >
                    {[
                      {
                        title: "JavaScript",
                        description: "Popular tutorials and examples",
                        query: "JavaScript tutorials",
                        color: "from-orange-400 to-red-500",
                        delay: 0.8
                      },
                      {
                        title: "React Hooks",
                        description: "Code examples and best practices",
                        query: "React hooks examples",
                        color: "from-blue-400 to-indigo-500",
                        delay: 0.9
                      },
                      {
                        title: "TypeScript",
                        description: "Interfaces and type definitions",
                        query: "TypeScript interfaces",
                        color: "from-teal-400 to-green-500",
                        delay: 1.0
                      }
                    ].map((category, index) => (
                      <motion.button
                        key={index}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: category.delay, type: "spring" }}
                        onClick={() => handleSuggestionClick(category.query)}
                        className="p-5 rounded-xl shadow-lg bg-white hover:shadow-xl transition-all duration-300 text-left relative overflow-hidden group"
                      >
                        <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${category.color}`}></div>
                        <h3 className="font-bold text-xl text-gray-800 mt-2 group-hover:text-blue-600 transition-colors">{category.title}</h3>
                        <p className="text-gray-500 mt-1 text-sm">{category.description}</p>

                        <div className="mt-4 flex justify-end">
                          <div className="text-xs text-blue-600 flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                            Search now <ChevronDown className="h-3 w-3 ml-1 rotate-270" />
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </motion.div>
                </div>
              </div>
            ) : (
              <div className="pt-6 pb-8 px-4 sm:px-6 lg:px-8"> {/* Adjusted padding */}
                <div className="w-full max-w-7xl mx-auto">
                  {/* Keep search bar visible on results page */}
                  {renderSearchBar()}

                  {/* Add tabs above filters */}
                  <div className="mb-6">
                    {renderTabs()}
                  </div>

                  {/* Two-column layout with FilterBar on left and results on right */}
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Left Column - FilterBar */}
                    <div className="w-full lg:w-64 flex-shrink-0">
                      <FilterBar
                        filters={{
                          language: filters.language,
                          type: filters.type,
                          time: filters.timeRange,
                          repository: filters.repository,
                          sort: filters.sortBy,
                        }}
                        onFilterChange={(type, value) => {
                          // Map FilterBar property names to our state property names
                          const mappedType = type === 'time' ? 'timeRange' : type === 'sort' ? 'sortBy' : type;
                          handleFilterChange(mappedType, value);
                        }}
                        resultCount={filteredResults.length}
                        results={filteredResults}
                      />
                    </div>

                    {/* Right Column - Results */}
                    <div className="flex-1">
                      {/* Display error/info message if any */}
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`mb-4 p-4 border rounded-lg ${error.includes('Showing results for')
                            ? 'bg-blue-50 border-blue-200'
                            : 'bg-red-50 border-red-200'
                            }`}
                        >
                          {(() => {
                            const suggestedQuery = getSuggestedQuery(query);
                            const lines = error.split('\n');
                            const isInfoMessage = error.includes('Showing results for');

                            return (
                              <div className={isInfoMessage ? 'text-blue-700' : 'text-red-700'}>
                                {lines.map((line, index) => {
                                  // Check if this line contains the suggestion
                                  if (line.includes('Did you mean') && suggestedQuery) {
                                    return (
                                      <p key={index} className="font-medium mb-2">
                                        💡 Did you mean{' '}
                                        <button
                                          onClick={() => handleSuggestionClick(suggestedQuery)}
                                          className="text-blue-600 hover:text-blue-800 underline font-semibold"
                                        >
                                          "{suggestedQuery}"
                                        </button>
                                        ?
                                      </p>
                                    );
                                  } else if (line.trim()) {
                                    return <p key={index} className="mb-1">{line}</p>;
                                  } else {
                                    return <br key={index} />;
                                  }
                                })}
                              </div>
                            );
                          })()}
                        </motion.div>
                      )}

                      <AnimatePresence mode="wait">
                        {loading ? (
                          <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex justify-center items-center h-64"
                          >
                            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                            <span className="ml-2 text-gray-600">Searching...</span>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="results"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                          >
                            {/* Show README.md matches if available */}
                            {showReadme && filteredResults.some(result => result.source.includes('README.md') || result.title?.includes('README')) && (
                              <div className="mb-8 bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                                <h3 className="text-lg font-semibold mb-2 flex items-center">
                                  <FileText className="mr-2 h-5 w-5 text-blue-500" />
                                  README Files
                                </h3>

                                <div className="space-y-4">
                                  {filteredResults
                                    .filter(result => result.source.includes('README.md') || result.title?.includes('README'))
                                    .slice(0, 3)
                                    .map((result, idx) => (
                                      <div key={`readme-${idx}`} className="border-t border-gray-100 pt-3 first:border-0 first:pt-0">
                                        <a
                                          href={result.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
                                        >
                                          {result.title || result.source}
                                        </a>
                                        {result.description && (
                                          <p
                                            className="text-sm text-gray-700 mt-1"
                                            dangerouslySetInnerHTML={{ __html: highlightMatchingText(result.description, query) }}
                                          />
                                        )}
                                        <div className="flex items-center mt-2 text-xs text-gray-500">
                                          <span className="flex items-center">
                                            <span className="w-2 h-2 rounded-full bg-blue-400 mr-1.5"></span>
                                            {result.source.split('/').slice(-2).join('/')}
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                </div>
                              </div>
                            )}

                            <ResultsList
                              results={filteredResults}
                              searchQuery={query}
                              onGitHubCardClick={handleGitHubCardClick}
                              onVideoCardClick={handleVideoCardClick}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
          <SubscriptionModal open={showSubscriptionModal} onClose={() => setShowSubscriptionModal(false)} />
        </div>
      )}
    </SidebarLayout>
  );
}

export default App;
