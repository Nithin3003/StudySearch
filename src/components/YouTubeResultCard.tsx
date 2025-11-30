import React, { useState } from 'react';
import { Play, Calendar, Eye, ThumbsUp, ExternalLink, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { SearchResult } from '../types';

interface YouTubeResultCardProps {
  result: SearchResult;
  searchQuery: string;
  onCardClick: (result: SearchResult) => void;
}

const YouTubeResultCard: React.FC<YouTubeResultCardProps> = ({ result, searchQuery, onCardClick }) => {
  const [isHovered, setIsHovered] = useState(false);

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

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatViewCount = (views: number) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M views`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K views`;
    }
    return `${views} views`;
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

  const getVideoId = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
    return match ? match[1] : null;
  };

  const videoId = getVideoId(result.url);
  const thumbnailUrl = result.thumbnail || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-lg border border-gray-100 dark:border-gray-700 transition-all duration-300 cursor-pointer"
      whileHover={{ y: -2 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => onCardClick(result)}
    >
      {/* Video Thumbnail Section */}
      <div className="relative aspect-video bg-gray-100 dark:bg-gray-700 overflow-hidden">
        <motion.img
          src={thumbnailUrl}
          alt={result.title}
          className={`w-full h-full object-cover transition-all duration-300 ${
            isHovered ? 'scale-105' : 'scale-100'
          }`}
          onError={(e) => {
            // Fallback to lower quality thumbnail
            (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
          }}
        />
        
        {/* Play button overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 opacity-0 hover:opacity-100 transition-opacity duration-200">
          <motion.div
            className="bg-red-600 rounded-full p-4 shadow-lg"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <Play className="h-8 w-8 text-white fill-current" />
          </motion.div>
        </div>

        {/* Duration badge (if available) */}
        {result.duration && (
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-2 py-1 rounded">
            {typeof result.duration === 'number' ? formatDuration(result.duration) : result.duration}
          </div>
        )}

        {/* YouTube logo */}
        <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
          YouTube
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4">
        {/* Video Title */}
        <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-2 mb-2 leading-tight">
          <a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200"
          >
            {highlightText(result.title, searchQuery)}
          </a>
        </h3>

        {/* Channel Info */}
        <div className="flex items-center mb-3">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {result.channelTitle ? result.channelTitle.charAt(0).toUpperCase() : 'Y'}
            </div>
            <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              {result.channelTitle || result.source}
            </span>
          </div>
        </div>

        {/* Video Description */}
        {result.description && (
          <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 mb-3">
            {highlightText(result.description.slice(0, 200) + '...', searchQuery)}
          </p>
        )}

        {/* Video Stats */}
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
          <div className="flex items-center space-x-4">
            {result.views && (
              <div className="flex items-center">
                <Eye className="h-3 w-3 mr-1" />
                <span>{typeof result.views === 'number' ? formatViewCount(result.views) : result.views}</span>
              </div>
            )}
            
            {result.timestamp && (
              <div className="flex items-center">
                <Calendar className="h-3 w-3 mr-1" />
                <span>{formatDate(result.timestamp)}</span>
              </div>
            )}
          </div>

          {result.likes && (
            <div className="flex items-center">
              <ThumbsUp className="h-3 w-3 mr-1" />
              <span>{typeof result.likes === 'number' ? formatViewCount(result.likes) : result.likes}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            {/* Watch button */}
            <motion.a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Play className="h-3 w-3 mr-1.5 fill-current" />
              Watch
            </motion.a>

            {/* Channel link */}
            <motion.a
              href={`https://www.youtube.com/channel/${result.channelId || ''}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <User className="h-3 w-3 mr-1.5" />
              Channel
            </motion.a>
          </div>

          {/* External link icon */}
          <motion.a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ExternalLink className="h-4 w-4" />
          </motion.a>
        </div>
      </div>
    </motion.div>
  );
};

export default YouTubeResultCard;
