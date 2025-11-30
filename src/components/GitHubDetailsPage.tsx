import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Github, Star, GitFork, Eye, Calendar, ExternalLink,
  Bookmark, Code, Tag, ArrowLeft, Monitor
} from 'lucide-react';
import { SearchResult } from '../types';
import { useAuth } from '../lib/auth-context';

interface GitHubDetailsPageProps {
  result: SearchResult;
  onBack: () => void;
  onSave: (result: SearchResult) => void;
}

const GitHubDetailsPage: React.FC<GitHubDetailsPageProps> = ({ result, onBack, onSave }) => {
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(false);
  const [repoStats, setRepoStats] = useState({
    stars: result.stars || 0,
    forks: result.forks || 0,
    watchers: result.watchers || 0,
    openIssues: result.openIssues || 0,
  });

  useEffect(() => {
    // Check if repository is already saved
    // This would be implemented with Firebase integration
    // For now, just simulate
    const savedRepos = JSON.parse(localStorage.getItem('savedRepos') || '[]');
    setIsSaved(savedRepos.some((repo: any) => repo.id === result.id));
  }, [result.id]);

  const handleSave = () => {
    if (user) {
      onSave(result);
      setIsSaved(true);
      // Save to local storage temporarily (would be Firebase in production)
      const savedRepos = JSON.parse(localStorage.getItem('savedRepos') || '[]');
      savedRepos.push({
        id: result.id,
        title: result.title,
        url: result.url,
        userId: user.uid,
        savedAt: new Date().toISOString()
      });
      localStorage.setItem('savedRepos', JSON.stringify(savedRepos));
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return '1 day ago';
    if (diffDays < 30) return `${diffDays} days ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  const getGitHub1sUrl = (url: string) => {
    return url.replace('github.com', 'github1s.com');
  };

  const canPreviewInVSCode = (url: string) => {
    // Check if this is a repository that can be previewed in VSCode
    return url.includes('github.com') && !url.includes('/blob/') && !url.includes('/tree/');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6"
    >
      <div className="max-w-4xl mx-auto">
        {/* Header with back button */}
        <div className="mb-6">
          <button
            onClick={onBack}
            className="flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to results
          </button>
        </div>

        {/* Repository Details Card */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center">
                  <Github className="h-8 w-8" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold mb-2">{result.title}</h1>
                  <p className="text-blue-100 text-sm">
                    Updated {formatDate(result.timestamp)}
                  </p>
                </div>
              </div>

              {result.language && (
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
                  {result.language}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          {result.description && (
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
                {result.description}
              </p>
            </div>
          )}

          {/* Repository Stats */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Repository Statistics</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <Star className="h-6 w-6 text-yellow-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatNumber(repoStats.stars)}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Stars</div>
              </div>

              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <GitFork className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatNumber(repoStats.forks)}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Forks</div>
              </div>

              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <Eye className="h-6 w-6 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatNumber(repoStats.watchers)}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Watching</div>
              </div>

              <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <Tag className="h-6 w-6 text-red-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatNumber(repoStats.openIssues)}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Issues</div>
              </div>
            </div>
          </div>

          {/* Topics */}
          {result.topics && result.topics.length > 0 && (
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Topics</h3>
              <div className="flex flex-wrap gap-2">
                {result.topics.map((topic, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800/30"
                  >
                    <Tag className="h-3 w-3 mr-1" />
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Actions</h3>
            <div className="flex flex-wrap gap-3">
              {/* Open Repository */}
              <motion.a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Github className="h-4 w-4 mr-2" />
                Open Repository
                <ExternalLink className="h-3 w-3 ml-2" />
              </motion.a>

              {/* Save Repository */}
              <motion.button
                onClick={handleSave}
                disabled={isSaved}
                className={`inline-flex items-center px-4 py-2 rounded-lg transition-colors ${isSaved
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                whileHover={!isSaved ? { scale: 1.02 } : {}}
                whileTap={!isSaved ? { scale: 0.98 } : {}}
              >
                <Bookmark className="h-4 w-4 mr-2" />
                {isSaved ? 'Saved' : 'Save Repository'}
              </motion.button>

              {/* Preview in VSCode (GitHub1s) */}
              {canPreviewInVSCode(result.url) && (
                <motion.a
                  href={getGitHub1sUrl(result.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  Preview in VSCode
                  <ExternalLink className="h-3 w-3 ml-2" />
                  <span className="ml-2 bg-purple-500 px-2 py-0.5 rounded text-xs">NEW</span>
                </motion.a>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default GitHubDetailsPage;
