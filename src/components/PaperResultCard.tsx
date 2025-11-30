import React, { useState } from 'react';
import { FileText, Calendar, Users, ExternalLink, BookOpen, Star, Download, Quote } from 'lucide-react';
import { motion } from 'framer-motion';
import { SearchResult } from '../types';

interface PaperResultCardProps {
  result: SearchResult & {
    authors?: string;
    venue?: string;
    citationCount?: number;
    year?: number;
    doi?: string;
    categories?: string[];
  };
  searchQuery: string;
  onCardClick: (result: SearchResult) => void;
}

const PaperResultCard: React.FC<PaperResultCardProps> = ({ result, searchQuery, onCardClick }) => {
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

  const formatCitationCount = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`;
    }
    return count.toString();
  };

  const getVenueType = (venue: string) => {
    const lowerVenue = venue.toLowerCase();
    if (lowerVenue.includes('arxiv')) return 'Preprint';
    if (lowerVenue.includes('conference') || lowerVenue.includes('proceedings')) return 'Conference';
    if (lowerVenue.includes('journal')) return 'Journal';
    if (lowerVenue.includes('workshop')) return 'Workshop';
    return 'Publication';
  };

  const getSourceColor = (source: string) => {
    switch (source.toLowerCase()) {
      case 'arxiv':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      case 'semantic scholar':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getCitationColor = (count: number) => {
    if (count >= 100) return 'text-green-600 dark:text-green-400';
    if (count >= 10) return 'text-blue-600 dark:text-blue-400';
    if (count > 0) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-gray-500 dark:text-gray-400';
  };

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-lg border border-gray-100 dark:border-gray-700 transition-all duration-300 cursor-pointer"
      whileHover={{ y: -2 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => onCardClick(result)}
    >
      {/* Paper Header */}
      <div className="p-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3 flex-1">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-white" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getSourceColor(result.source)}`}>
                  {result.source}
                </span>
                {result.venue && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300">
                    <BookOpen className="h-3 w-3 mr-1" />
                    {getVenueType(result.venue)}
                  </span>
                )}
              </div>
              
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-2 leading-tight">
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                >
                  {highlightText(result.title, searchQuery)}
                </a>
              </h3>
            </div>
          </div>
          
          {/* Citation count */}
          {result.citationCount !== undefined && (
            <div className="flex items-center space-x-1 flex-shrink-0 ml-4">
              <Quote className={`h-4 w-4 ${getCitationColor(result.citationCount)}`} />
              <span className={`text-sm font-medium ${getCitationColor(result.citationCount)}`}>
                {formatCitationCount(result.citationCount)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Paper Content */}
      <div className="p-4">
        {/* Authors and Publication Info */}
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-3">
          <div className="flex items-center space-x-4">
            {result.authors && (
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-1" />
                <span className="line-clamp-1">
                  {result.authors.length > 80 
                    ? `${result.authors.substring(0, 80)}...` 
                    : result.authors}
                </span>
              </div>
            )}
            
            {result.timestamp && (
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                <span>{formatDate(result.timestamp)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Venue Information */}
        {result.venue && result.venue !== 'Unknown Venue' && (
          <div className="mb-3">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Published in: {result.venue}
            </span>
          </div>
        )}

        {/* Abstract */}
        {result.description && (
          <div className="mb-4">
            <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-4 leading-relaxed">
              {highlightText(result.description, searchQuery)}
            </p>
          </div>
        )}

        {/* Categories/Tags */}
        {result.categories && result.categories.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {result.categories.slice(0, 4).map((category, index) => (
              <span 
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
              >
                {category}
              </span>
            ))}
            {result.categories.length > 4 && (
              <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1">
                +{result.categories.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            {/* Read Paper button */}
            <motion.a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FileText className="h-3 w-3 mr-1.5" />
              Read Paper
            </motion.a>

            {/* PDF Download (for ArXiv papers) */}
            {result.source.toLowerCase() === 'arxiv' && (
              <motion.a
                href={result.url.replace('/abs/', '/pdf/') + '.pdf'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Download className="h-3 w-3 mr-1.5" />
                PDF
              </motion.a>
            )}

            {/* Citation count badge */}
            {result.citationCount !== undefined && result.citationCount > 0 && (
              <div className="inline-flex items-center px-2 py-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 text-xs rounded-lg">
                <Star className="h-3 w-3 mr-1" />
                {result.citationCount} citations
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

export default PaperResultCard;
