import axios from 'axios';
import { SearchResult } from '../types';

const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
const YOUTUBE_SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';
const YOUTUBE_VIDEOS_URL = 'https://www.googleapis.com/youtube/v3/videos';

export interface YouTubeSearchResponse {
  items: YouTubeVideo[];
  pageInfo: {
    totalResults: number;
    resultsPerPage: number;
  };
}

export interface YouTubeVideo {
  id: {
    videoId: string;
  };
  snippet: {
    title: string;
    description: string;
    channelTitle: string;
    channelId: string;
    publishedAt: string;
    thumbnails: {
      default: { url: string };
      medium: { url: string };
      high: { url: string };
      maxres?: { url: string };
    };
  };
}

export interface YouTubeVideoDetails {
  id: string;
  contentDetails: {
    duration: string;
  };
  statistics: {
    viewCount: string;
    likeCount?: string;
  };
}

export async function fetchYouTubeResults(query: string, maxResults: number = 10): Promise<SearchResult[]> {
  try {
    if (!YOUTUBE_API_KEY) {
      console.warn('YouTube API key not found. YouTube videos will not be available.');
      throw new Error('YouTube service unavailable - API key not configured');
    }

    if (!query || query.trim().length === 0) {
      throw new Error('Search query cannot be empty');
    }

    // First, search for videos
    const searchResponse = await axios.get(YOUTUBE_SEARCH_URL, {
      params: {
        key: YOUTUBE_API_KEY,
        q: query,
        part: 'snippet',
        type: 'video',
        maxResults,
        order: 'relevance',
        safeSearch: 'strict',
        videoEmbeddable: 'true'
      },
      timeout: 15000 // Increased timeout for better reliability
    });

    if (searchResponse.status !== 200) {
      throw new Error(`YouTube API request failed: ${searchResponse.status} ${searchResponse.statusText}`);
    }

    const searchData: YouTubeSearchResponse = searchResponse.data;

    if (!searchData) {
      throw new Error('Invalid response from YouTube API');
    }

    if (!Array.isArray(searchData.items)) {
      console.error('Invalid YouTube API response format:', searchData);
      throw new Error('YouTube API returned invalid data format');
    }

    if (searchData.items.length === 0) {
      console.log('No YouTube results found for query:', query);
      throw new Error(`No YouTube videos found for "${query}". Try different search terms.`);
    }

    // Get video IDs for fetching additional details
    const videoIds = searchData.items
      .filter((video: YouTubeVideo) => video.id && video.id.videoId)
      .map((video: YouTubeVideo) => video.id.videoId)
      .join(',');

    if (!videoIds) {
      throw new Error('No valid video IDs found in YouTube response');
    }

    // Fetch video details for duration, views, and likes
    let videoDetails: Record<string, YouTubeVideoDetails> = {};
    
    try {
      const detailsResponse = await axios.get(YOUTUBE_VIDEOS_URL, {
        params: {
          key: YOUTUBE_API_KEY,
          id: videoIds,
          part: 'contentDetails,statistics',
        },
        timeout: 10000
      });

      const detailsData = detailsResponse.data;
      
      if (detailsData && detailsData.items && Array.isArray(detailsData.items)) {
        detailsData.items.forEach((video: YouTubeVideoDetails) => {
          if (video.id) {
            videoDetails[video.id] = video;
          }
        });
      }
    } catch (detailsError) {
      console.warn('Failed to fetch YouTube video details, proceeding with basic info:', detailsError);
      // Continue without detailed stats rather than failing completely
    }

    // Helper function to parse ISO 8601 duration to seconds
    const parseDuration = (duration: string): number => {
      try {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!match) return 0;
        const hours = parseInt(match[1] || '0');
        const minutes = parseInt(match[2] || '0');
        const seconds = parseInt(match[3] || '0');
        return hours * 3600 + minutes * 60 + seconds;
      } catch (error) {
        console.warn('Failed to parse duration:', duration, error);
        return 0;
      }
    };

    // Helper function to format view count
    const formatNumber = (num: string): number => {
      try {
        return parseInt(num) || 0;
      } catch (error) {
        console.warn('Failed to parse number:', num, error);
        return 0;
      }
    };

    const results = searchData.items
      .filter((video: YouTubeVideo) => video.id && video.id.videoId && video.snippet)
      .map((video: YouTubeVideo) => {
        const videoId = video.id.videoId;
        const details = videoDetails[videoId];
        
        try {
          const result: SearchResult = {
            id: `youtube-${videoId}`,
            title: video.snippet.title || 'Untitled Video',
            type: 'video' as const,
            source: video.snippet.channelTitle || 'Unknown Channel',
            url: `https://www.youtube.com/watch?v=${videoId}`,
            snippet: video.snippet.description || 'No description available',
            description: video.snippet.description || 'No description available',
            timestamp: video.snippet.publishedAt || new Date().toISOString(),
            thumbnail: video.snippet.thumbnails?.maxres?.url || 
                      video.snippet.thumbnails?.high?.url || 
                      video.snippet.thumbnails?.medium?.url || 
                      video.snippet.thumbnails?.default?.url ||
                      `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
            channelTitle: video.snippet.channelTitle || 'Unknown Channel',
            channelId: video.snippet.channelId || '',
          };

          // Add video statistics if available
          if (details) {
            if (details.contentDetails?.duration) {
              result.duration = parseDuration(details.contentDetails.duration);
            }
            if (details.statistics?.viewCount) {
              result.views = formatNumber(details.statistics.viewCount);
            }
            if (details.statistics?.likeCount) {
              result.likes = formatNumber(details.statistics.likeCount);
            }
          }

          return result;
        } catch (videoError) {
          console.warn('Failed to process video:', videoId, videoError);
          return null;
        }
      })
      .filter((result): result is SearchResult => result !== null);

    if (results.length === 0) {
      throw new Error('Failed to process any YouTube videos from the response');
    }

    return results;
  } catch (error: any) {
    console.error('Error fetching YouTube results:', error);
    
    // Enhanced error handling with specific messages
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 403) {
        if (errorData?.error?.message?.includes('quota')) {
          throw new Error('YouTube API quota exceeded. Video search temporarily unavailable.');
        } else if (errorData?.error?.message?.includes('key')) {
          throw new Error('YouTube API authentication failed. Please check configuration.');
        } else {
          throw new Error('YouTube API access denied. Service temporarily unavailable.');
        }
      } else if (status === 400) {
        const message = errorData?.error?.message || 'Invalid request';
        throw new Error(`YouTube search failed: ${message}`);
      } else if (status === 404) {
        throw new Error('YouTube API endpoint not found. Service may be temporarily unavailable.');
      } else if (status >= 500) {
        throw new Error('YouTube service is temporarily unavailable. Please try again later.');
      } else {
        throw new Error(`YouTube API error (${status}): ${errorData?.error?.message || 'Unknown error'}`);
      }
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error('Network error: Unable to connect to YouTube. Please check your internet connection.');
    } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      throw new Error('YouTube request timed out. Please try again.');
    } else if (error.message && !error.message.includes('YouTube')) {
      // Re-throw our custom error messages
      throw error;
    } else {
      throw new Error('YouTube search failed due to an unexpected error. Please try again.');
    }
  }
}
