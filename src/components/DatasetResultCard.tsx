import React from 'react';
import { Database, Calendar, Download, ExternalLink, FileText, Tag, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { SearchResult } from '../types';

interface DatasetResultCardProps {
  result: SearchResult & {
    size?: string;
    format?: string;
    downloads?: number;
    lastUpdated?: string;
    license?: string;
    tags?: string[];
    owner?: {
      login: string;
      avatar_url?: string;
      url?: string;
    };
    stars?: number; // Kernel count from Kaggle
    views?: number; // Download count as views
  };
  searchQuery: string;
  onCardClick: (result: SearchResult) => void;
}

const DatasetResultCard: React.FC<DatasetResultCardProps> = ({ result, searchQuery, onCardClick }) => {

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

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const formatDownloads = (downloads: number) => {
    if (downloads >= 1000000) {
      return `${(downloads / 1000000).toFixed(1)}M`;
    } else if (downloads >= 1000) {
      return `${(downloads / 1000).toFixed(1)}K`;
    }
    return downloads.toString();
  };

  const getSourceColor = (source: string) => {
    const lowerSource = source.toLowerCase();
    if (lowerSource.includes('kaggle')) {
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
    } else if (lowerSource.includes('huggingface')) {
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
    } else if (lowerSource.includes('github')) {
      return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
    return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300';
  };

  const getFormatColor = (format: string) => {
    const lowerFormat = format?.toLowerCase() || '';
    if (lowerFormat.includes('csv')) {
      return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
    } else if (lowerFormat.includes('json')) {
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
    } else if (lowerFormat.includes('parquet')) {
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300';
    } else if (lowerFormat.includes('sql')) {
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300';
    }
    return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
  };

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-lg border border-gray-100 dark:border-gray-700 transition-all duration-300 cursor-pointer"
      whileHover={{ y: -2 }}
      onClick={() => onCardClick(result)}
    >
      {/* Dataset Header */}
      <div className="p-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3 flex-1">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <Database className="h-6 w-6 text-white" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getSourceColor(result.source)}`}>
                  {result.source}
                </span>
                {result.format && (
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getFormatColor(result.format)}`}>
                    <FileText className="h-3 w-3 mr-1" />
                    {result.format.toUpperCase()}
                  </span>
                )}
              </div>
              
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-2 leading-tight">
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-green-600 dark:hover:text-green-400 transition-colors duration-200"
                >
                  {highlightText(result.title, searchQuery)}
                </a>
              </h3>
            </div>
          </div>
          
          {/* Download count */}
          {result.downloads !== undefined && (
            <div className="flex items-center space-x-1 flex-shrink-0 ml-4">
              <Download className="h-4 w-4 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-green-600 dark:text-green-400">
                {formatDownloads(result.downloads)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Dataset Content */}
      <div className="p-4">
        {/* Dataset Metadata */}
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-3">
          <div className="flex items-center space-x-4">
            {result.size && (
              <div className="flex items-center">
                <Database className="h-4 w-4 mr-1" />
                <span>{result.size}</span>
              </div>
            )}
            
            {result.timestamp && (
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                <span>{formatDate(result.timestamp)}</span>
              </div>
            )}
            
            {result.downloads && (
              <div className="flex items-center">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span>{formatDownloads(result.downloads)} downloads</span>
              </div>
            )}
          </div>
        </div>

        {/* Owner Information */}
        {result.owner && (
          <div className="flex items-center mb-3">
            <div className="flex items-center">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-medium mr-2">
                {result.owner.login.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Created by{' '}
                {result.owner.url ? (
                  <a
                    href={result.owner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {result.owner.login}
                  </a>
                ) : (
                  <span className="text-blue-600 dark:text-blue-400">{result.owner.login}</span>
                )}
              </span>
              
              {/* Kernel/Notebook count if available */}
              {result.stars && result.stars > 0 && (
                <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                  • {result.stars} kernels
                </span>
              )}
            </div>
          </div>
        )}

        {/* License Information */}
        {result.license && (
          <div className="mb-3">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              License: {result.license}
            </span>
          </div>
        )}

        {/* Dataset Description */}
        {result.description && (
          <div className="mb-4">
            <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-4 leading-relaxed">
              {highlightText(result.description, searchQuery)}
            </p>
          </div>
        )}

        {/* Tags */}
        {result.tags && result.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {result.tags.slice(0, 4).map((tag, index) => (
              <span 
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
              >
                <Tag className="h-3 w-3 mr-1" />
                {tag}
              </span>
            ))}
            {result.tags.length > 4 && (
              <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1">
                +{result.tags.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            {/* Download/View Dataset button */}
            <motion.a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Database className="h-3 w-3 mr-1.5" />
              View Dataset
            </motion.a>

            {/* Download button for direct datasets */}
            <motion.a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Download className="h-3 w-3 mr-1.5" />
              Download
            </motion.a>

            {/* Show popular badge */}
            {result.downloads && result.downloads > 1000 && (
              <div className="inline-flex items-center px-2 py-1 bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300 text-xs rounded-lg">
                <TrendingUp className="h-3 w-3 mr-1" />
                Popular
              </div>
            )}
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

export default DatasetResultCard;
