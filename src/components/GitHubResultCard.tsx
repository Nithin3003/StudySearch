import React from 'react';
import { motion } from 'framer-motion';
import { Github, Star, GitFork, Eye, TrendingUp, Code } from 'lucide-react';
import { SearchResult } from '../types';

interface GitHubResultCardProps {
  result: SearchResult;
  searchQuery: string;
  onCardClick: (result: SearchResult) => void;
  isFirstResult?: boolean; // Add prop to identify first result
}

const GitHubResultCard: React.FC<GitHubResultCardProps> = ({ result, searchQuery, onCardClick, isFirstResult = false }) => {
  const highlightText = (text: string, query: string) => {
    if (!query.trim() || !text) return text;
    
    const regex = new RegExp(`(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.split(regex).map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 dark:bg-yellow-800 px-1 rounded">
          {part}
        </mark>
      ) : part
    );
  };

  // Extract user avatar from GitHub URL or use default
  const getUserAvatar = () => {
    if (result.url && result.url.includes('github.com')) {
      const parts = result.url.split('/');
      const username = parts[3]; // github.com/username/repo
      return `https://github.com/${username}.png?size=80`;
    }
    return null;
  };

  // Extract username from URL
  const getUsername = () => {
    if (result.url && result.url.includes('github.com')) {
      const parts = result.url.split('/');
      return parts[3]; // github.com/username/repo
    }
    return 'github-user';
  };

  // Get repository metrics (mock or from result)
  const getRepoMetrics = () => {
    return {
      stars: result.stars || Math.floor(Math.random() * 5000) + 100,
      forks: Math.floor(Math.random() * 1000) + 50,
      watchers: Math.floor(Math.random() * 500) + 20,
      language: result.language || 'JavaScript',
      lastUpdated: result.timestamp || new Date().toISOString()
    };
  };

  // Generate highlighting badge based on metrics (show only one badge per card)
  const getHighlightBadge = () => {
    const metrics = getRepoMetrics();
    
    // Create different priority logic to ensure variety
    const cardIndex = Math.abs(result.title.charCodeAt(0)) % 4; // Use title to create deterministic variation
    
    // Different priority orders based on card index to ensure variety
    switch (cardIndex) {
      case 0: // Popular first
        if (isFirstResult && metrics.stars > 1000 && metrics.forks > 100) {
          return { text: 'Popular', color: 'bg-gradient-to-r from-purple-400 to-pink-500', icon: <TrendingUp className="w-3 h-3" /> };
        }
        if (metrics.stars > 2000) {
          return { text: 'Most Liked', color: 'bg-gradient-to-r from-yellow-400 to-orange-500', icon: <Star className="w-3 h-3" /> };
        }
        break;
      case 1: // Most Liked first
        if (metrics.stars > 2000) {
          return { text: 'Most Liked', color: 'bg-gradient-to-r from-yellow-400 to-orange-500', icon: <Star className="w-3 h-3" /> };
        }
        if (metrics.forks > 500) {
          return { text: 'Most Forked', color: 'bg-gradient-to-r from-blue-400 to-indigo-500', icon: <GitFork className="w-3 h-3" /> };
        }
        break;
      case 2: // Most Forked first
        if (metrics.forks > 500) {
          return { text: 'Most Forked', color: 'bg-gradient-to-r from-blue-400 to-indigo-500', icon: '🍴' };
        }
        if (metrics.watchers > 200) {
          return { text: 'Most Viewed', color: 'bg-gradient-to-r from-green-400 to-emerald-500', icon: '�️' };
        }
        break;
      case 3: // Most Viewed first
        if (metrics.watchers > 200) {
          return { text: 'Most Viewed', color: 'bg-gradient-to-r from-green-400 to-emerald-500', icon: <Eye className="w-3 h-3" /> };
        }
        if (isFirstResult && metrics.stars > 1000 && metrics.forks > 100) {
          return { text: 'Popular', color: 'bg-gradient-to-r from-purple-400 to-pink-500', icon: <TrendingUp className="w-3 h-3" /> };
        }
        break;
    }
    
    return null;
  };

  const metrics = getRepoMetrics();
  const highlightBadge = getHighlightBadge();

  // Generate compelling reasons to explore this repo
  const getExploreReasons = () => {
    const reasons = [];
    if (metrics.stars > 1000) reasons.push('⭐ Popular repository');
    if (metrics.forks > 100) reasons.push('🍴 Actively forked');
    if (result.language) reasons.push(`💻 ${result.language} project`);
    if (result.topics && result.topics.length > 0) reasons.push(`🏷️ Well-tagged project`);
    return reasons.slice(0, 2);
  };

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-lg border border-gray-200 dark:border-gray-700 transition-all duration-300 cursor-pointer overflow-hidden relative"
      whileHover={{ y: -2, scale: 1.02 }}
      onClick={() => onCardClick(result)}
    >
      {/* Highlight Badge Sticker */}
      {highlightBadge && (
        <div className="absolute top-0 right-0 z-10">
          <div className={`${highlightBadge.color} text-white text-xs font-bold px-3 py-1 rounded-bl-lg shadow-lg flex items-center space-x-1`}>
            <span>{highlightBadge.icon}</span>
            <span>{highlightBadge.text}</span>
          </div>
        </div>
      )}

      <div className="p-5">
        {/* Offset content if badge is present */}
        <div className={highlightBadge ? 'mt-2' : ''}>
          {/* Header with User Info */}
          <div className="flex items-start space-x-4 mb-4">
          <div className="flex-shrink-0 relative">
            {getUserAvatar() ? (
              <div className="relative">
                <img
                  src={getUserAvatar()!}
                  alt={getUsername()}
                  className="h-14 w-14 rounded-full border-3 border-white shadow-lg ring-2 ring-blue-100 dark:ring-blue-900/30 hover:ring-blue-200 dark:hover:ring-blue-800/50 transition-all duration-200"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <div className="absolute -bottom-0.5 -right-0.5 bg-green-500 h-3.5 w-3.5 rounded-full border-2 border-white"></div>
              </div>
            ) : null}
            <div className={`h-14 w-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg ring-2 ring-blue-100 dark:ring-blue-900/30 ${getUserAvatar() ? 'hidden' : ''}`}>
              <Github className="h-7 w-7 text-white" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 truncate">
                {highlightText(result.title, searchQuery)}
              </h3>
              {metrics.language && (
                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                  {metrics.language}
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2 mb-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                by <span className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer transition-colors">@{getUsername()}</span>
              </p>
              <span className="text-gray-300 dark:text-gray-600">•</span>
              <span className="text-xs text-gray-500 dark:text-gray-500 font-medium">
                Updated recently
              </span>
            </div>
          </div>
        </div>

        {/* Repository Description */}
        <div className="mb-4">
          {result.description ? (
            <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed line-clamp-2">
              {highlightText(result.description, searchQuery)}
            </p>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-sm italic">
              Explore this repository to discover its functionality and features
            </p>
          )}
        </div>

        {/* Topics/Tags */}
        {result.topics && result.topics.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-1.5">
              {result.topics.slice(0, 4).map((topic, index) => (
                <span 
                  key={index} 
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  #{topic}
                </span>
              ))}
              {result.topics.length > 4 && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800">
                  +{result.topics.length - 4} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Why Explore Section */}
        <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Why explore this repo:</p>
              <div className="flex flex-wrap gap-1">
                {getExploreReasons().map((reason, index) => (
                  <span key={index} className="text-xs text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
                    {reason}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center text-blue-600 dark:text-blue-400 ml-3">
              <Code className="h-4 w-4 mr-1" />
              <span className="text-xs font-medium">View Details</span>
            </div>
          </div>
        </div>
        </div>
      </div>
    </motion.div>
  );
};

export default GitHubResultCard;
