import axios from 'axios';
import { SearchResult } from '../types';

// Kaggle API configuration
const KAGGLE_API_BASE = 'https://www.kaggle.com/api/v1';
const KAGGLE_USERNAME = import.meta.env.VITE_KAGGLE_USERNAME;
const KAGGLE_KEY = import.meta.env.VITE_KAGGLE_KEY;

// Validate Kaggle credentials
if (!KAGGLE_USERNAME || !KAGGLE_KEY) {
  console.warn('Kaggle API credentials not found. Dataset search will use limited functionality.');
}

// Interface for Kaggle dataset response
interface KaggleDataset {
  ref: string;
  title: string;
  size: number;
  lastUpdated: string;
  downloadCount: number;
  isPrivate: boolean;
  isFeatured: boolean;
  licenseName: string;
  description: string;
  ownerName: string;
  ownerRef: string;
  kernelCount: number;
  titleNullable: string;
  subtitleNullable: string;
  creatorName: string;
  creatorUrl: string;
  totalBytes: number;
  url: string;
  tags: Array<{
    ref: string;
    name: string;
    description: string;
    fullPath: string;
    competitionCount: number;
    datasetCount: number;
    scriptCount: number;
    totalCount: number;
  }>;
}

// Format file size from bytes
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Get dataset format from file extensions
function getDatasetFormat(dataset: KaggleDataset): string {
  // This would typically come from file listings, but Kaggle API doesn't provide detailed file info in search
  // We'll make educated guesses based on common patterns or default to CSV
  const title = dataset.title.toLowerCase();
  const description = dataset.description.toLowerCase();
  
  if (title.includes('json') || description.includes('json')) return 'JSON';
  if (title.includes('sql') || description.includes('database')) return 'SQL';
  if (title.includes('parquet')) return 'Parquet';
  if (title.includes('excel') || title.includes('xlsx')) return 'Excel';
  if (title.includes('tsv')) return 'TSV';
  
  // Default to CSV as it's the most common format on Kaggle
  return 'CSV';
}

// Fetch dataset results from Kaggle API
export async function fetchDatasetResults(query: string, limit: number = 10): Promise<SearchResult[]> {
  try {
    // Validate input
    if (!query || query.trim().length === 0) {
      throw new Error('Search query cannot be empty');
    }

    // If no Kaggle credentials, throw error with instruction
    if (!KAGGLE_USERNAME || !KAGGLE_KEY) {
      throw new Error('Kaggle API credentials not configured. Please add VITE_KAGGLE_USERNAME and VITE_KAGGLE_KEY to your environment variables.');
    }

    // Prepare Kaggle API request
    const url = `${KAGGLE_API_BASE}/datasets/list`;
    const params = {
      search: query.trim(),
      page: 1,
      pageSize: Math.min(limit, 20), // Kaggle API typically limits to 20 per page
      sortBy: 'relevance', // Options: relevance, hot, votes, updated, active
      group: 'public', // Only public datasets
      filetype: 'all',
      license: 'all',
      tagids: ''
    };

    console.log('Fetching datasets from Kaggle API with query:', query);

    // Make request to Kaggle API
    const response = await axios.get(url, {
      params,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      auth: {
        username: KAGGLE_USERNAME,
        password: KAGGLE_KEY
      },
      timeout: 15000 // 15 second timeout
    });

    if (response.status !== 200) {
      throw new Error(`Kaggle API request failed: ${response.status} ${response.statusText}`);
    }

    const datasets: KaggleDataset[] = response.data;
    
    if (!Array.isArray(datasets)) {
      console.error('Invalid Kaggle API response format:', response.data);
      throw new Error('Invalid response format from Kaggle API');
    }

    if (datasets.length === 0) {
      console.log('No dataset results found for query:', query);
      return [];
    }

    console.log(`Found ${datasets.length} datasets from Kaggle API`);

    // Map Kaggle datasets to SearchResult format
    const searchResults: SearchResult[] = datasets.map((dataset) => {
      // Extract tags
      const tags = dataset.tags ? dataset.tags.map(tag => tag.name) : [];
      
      // Create dataset URL
      const datasetUrl = `https://www.kaggle.com/datasets/${dataset.ref}`;
      
      return {
        id: `kaggle-${dataset.ref}`,
        title: dataset.title || dataset.titleNullable || 'Untitled Dataset',
        type: 'dataset' as const,
        source: 'Kaggle',
        url: datasetUrl,
        snippet: '', // Kaggle doesn't provide snippets in search results
        description: dataset.description || dataset.subtitleNullable || 'No description available',
        timestamp: dataset.lastUpdated,
        tags: tags,
        // Dataset-specific fields
        downloads: dataset.downloadCount,
        size: formatBytes(dataset.totalBytes || dataset.size || 0),
        format: getDatasetFormat(dataset),
        license: dataset.licenseName || 'Unknown License',
        // Additional metadata
        owner: {
          login: dataset.ownerName || dataset.creatorName,
          avatar_url: '', // Kaggle API doesn't provide avatar URLs in search
          url: dataset.creatorUrl || `https://www.kaggle.com/${dataset.ownerRef || dataset.creatorName}`
        },
        // Kaggle-specific extras
        stars: dataset.kernelCount, // Use kernel count as a popularity metric
        views: dataset.downloadCount, // Use download count as views
      };
    });

    return searchResults;
  } catch (error: any) {
    console.error('Error fetching Kaggle dataset results:', error);
    
    // Handle specific error types
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        throw new Error('Kaggle API authentication failed. Please check your username and API key.');
      } else if (status === 403) {
        throw new Error('Kaggle API access forbidden. Please verify your API key permissions.');
      } else if (status === 429) {
        throw new Error('Kaggle API rate limit exceeded. Please try again later.');
      } else if (status === 404) {
        throw new Error('Kaggle API endpoint not found. Please check the API version.');
      } else {
        throw new Error(`Kaggle API error (${status}): ${error.response.data?.message || error.message}`);
      }
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error('Network error. Please check your internet connection.');
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Kaggle API request timeout. Please try again.');
    } else {
      throw new Error(`Dataset search failed: ${error.message}`);
    }
  }
}
