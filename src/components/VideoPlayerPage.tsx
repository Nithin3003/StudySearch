import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Youtube, Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';
import { SearchResult } from '../types';

interface VideoPlayerPageProps {
  result: SearchResult;
  onBack: () => void;
}

const VideoPlayerPage: React.FC<VideoPlayerPageProps> = ({ result, onBack }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const getVideoId = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
    return match ? match[1] : null;
  };

  const videoId = getVideoId(result.url);
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1`;

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatViewCount = (views: number | string) => {
    const num = typeof views === 'string' ? parseInt(views) : views;
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M views`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K views`;
    }
    return `${num} views`;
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-black text-white"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header with back button */}
        <div className="p-4 bg-black/80 backdrop-blur-sm">
          <button
            onClick={onBack}
            className="flex items-center text-white/80 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to results
          </button>
        </div>

        {/* Video Player Section */}
        <div className="relative">
          {/* Video Container */}
          <div className="relative aspect-video bg-black">
            {videoId ? (
              <iframe
                src={embedUrl}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={result.title}
              />
            ) : (
              <div className="flex items-center justify-center h-full bg-gray-800">
                <div className="text-center">
                  <Youtube className="h-16 w-16 text-red-500 mx-auto mb-4" />
                  <p className="text-gray-300">Unable to load video</p>
                  <a 
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-red-500 hover:text-red-400 mt-2 inline-flex items-center"
                  >
                    Watch on YouTube
                    <ExternalLink className="h-4 w-4 ml-1" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Video Information */}
        <div className="p-6 bg-gray-900">
          <div className="max-w-4xl mx-auto">
            {/* Video Title */}
            <h1 className="text-2xl font-bold mb-4 text-white leading-tight">
              {result.title}
            </h1>

            {/* Video Stats and Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 gap-4">
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                {result.views && (
                  <span className="flex items-center">
                    <Play className="h-4 w-4 mr-1" />
                    {typeof result.views === 'number' ? formatViewCount(result.views) : result.views}
                  </span>
                )}
                
                <span className="flex items-center">
                  <Youtube className="h-4 w-4 mr-1" />
                  {formatDate(result.timestamp)}
                </span>

                {result.duration && (
                  <span className="flex items-center">
                    <Volume2 className="h-4 w-4 mr-1" />
                    {typeof result.duration === 'number' ? formatDuration(result.duration) : result.duration}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Youtube className="h-4 w-4 mr-2" />
                  Watch on YouTube
                  <ExternalLink className="h-3 w-3 ml-2" />
                </a>
              </div>
            </div>

            {/* Channel Information */}
            <div className="flex items-center justify-between py-4 border-t border-gray-700">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white text-sm font-medium mr-3">
                  {result.channelTitle ? result.channelTitle.charAt(0).toUpperCase() : 'Y'}
                </div>
                <div>
                  <div className="font-medium text-white">{result.channelTitle || result.source}</div>
                  <div className="text-sm text-gray-400">Content Creator</div>
                </div>
              </div>

              {result.channelId && (
                <a
                  href={`https://www.youtube.com/channel/${result.channelId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-500 hover:text-red-400 text-sm flex items-center"
                >
                  View Channel
                  <ExternalLink className="h-3 w-3 ml-1" />
                </a>
              )}
            </div>

            {/* Video Description */}
            {result.description && (
              <div className="mt-6 p-4 bg-gray-800 rounded-lg">
                <h3 className="text-lg font-semibold mb-3 text-white">Description</h3>
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {result.description.length > 500 
                    ? `${result.description.slice(0, 500)}...` 
                    : result.description
                  }
                </p>
                {result.description.length > 500 && (
                  <button className="text-red-500 hover:text-red-400 text-sm mt-2">
                    Show more
                  </button>
                )}
              </div>
            )}

            {/* Related Actions */}
            <div className="mt-6 p-4 bg-gray-800 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-white">Quick Actions</h3>
              <div className="flex flex-wrap gap-3">
                <button className="inline-flex items-center px-3 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm">
                  <Volume2 className="h-4 w-4 mr-2" />
                  Save to Playlist
                </button>
                <button className="inline-flex items-center px-3 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Share Video
                </button>
                <button className="inline-flex items-center px-3 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm">
                  <Play className="h-4 w-4 mr-2" />
                  Add to Queue
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default VideoPlayerPage;
