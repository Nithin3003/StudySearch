import axios from 'axios';
import { SearchResult, SearchFilters, defaultSearchFilters } from '../types';
import { fetchYouTubeResults } from './youtubeService';
import { fetchAcademicPapers } from './papersService';
import { fetchDatasetResults } from './datasetService';

// GitHub API endpoints
const GITHUB_CODE_API = 'https://api.github.com/search/code';
const GITHUB_REPOS_API = 'https://api.github.com/search/repositories';
const STACKOVERFLOW_API = 'https://api.stackexchange.com/2.3/search/advanced';
// API keys
const API_KEY_stack = 'rl_E3Cw6rhQyQHAAhiTbyHKPpX44';
const API_KEY_github = import.meta.env.VITE_GITHUB_TOKEN;

// Validate GitHub token
if (!API_KEY_github) {
  console.error('GitHub token not found. Please check your environment variables.');
}

// Error types for better error handling
export interface SearchError {
  type: 'API_ERROR' | 'NETWORK_ERROR' | 'RATE_LIMIT' | 'INVALID_TOKEN' | 'NO_RESULTS' | 'UNKNOWN';
  message: string;
  details?: any;
}

// Function to fetch GitHub repository results with enhanced details
async function fetchGitHubRepositories(query: string, filters: SearchFilters = defaultSearchFilters): Promise<SearchResult[]> {
  try {
    // Validate GitHub token
    if (!API_KEY_github) {
      throw new Error('GitHub API token is not configured. Please check your environment variables.');
    }

    // Validate query
    if (!query || query.trim().length === 0) {
      throw new Error('Search query cannot be empty');
    }

    // Construct the GitHub API URL with query and filters
    const url = new URL(GITHUB_REPOS_API);

    // Build the query string with filters
    let queryString = query.trim();

    // Add language filter if specified
    if (filters.language && filters.language !== 'all') {
      queryString += ` language:${filters.language}`;
    }

    // Add sort parameters
    let sort = 'stars';
    let order = 'desc';

    if (filters.sortBy === 'recent') {
      sort = 'updated';
    } else if (filters.sortBy === 'relevance') {
      sort = 'score';
    }

    // Add time range filter if specified
    if (filters.timeRange !== 'all') {
      const now = new Date();
      let daysAgo;

      switch (filters.timeRange) {
        case 'day':
          daysAgo = 1;
          break;
        case 'week':
          daysAgo = 7;
          break;
        case 'month':
          daysAgo = 30;
          break;
        case 'year':
          daysAgo = 365;
          break;
        default:
          daysAgo = 0;
      }

      if (daysAgo > 0) {
        const pastDate = new Date(now);
        pastDate.setDate(now.getDate() - daysAgo);
        const dateStr = pastDate.toISOString().split('T')[0];
        queryString += ` pushed:>${dateStr}`;
      }
    }

    // Add the query parameters
    url.searchParams.append('q', queryString);
    url.searchParams.append('sort', sort);
    url.searchParams.append('order', order);
    url.searchParams.append('per_page', '15'); // Increased to get more repos

    console.log('GitHub repo search URL:', url.toString());

    // Fetch results from GitHub API
    const response = await axios.get(url.toString(), {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'Authorization': `token ${API_KEY_github}`,
        'User-Agent': 'SearchCenter-App'
      },
      timeout: 10000 // 10 second timeout
    });

    if (response.status !== 200) {
      throw new Error(`GitHub API request failed: ${response.status} ${response.statusText}`);
    }

    const data = response.data;

    if (!data || !Array.isArray(data.items)) {
      console.error('Invalid GitHub API response format:', data);
      throw new Error('Invalid response format from GitHub API');
    }

    if (data.items.length === 0) {
      console.log('No repository results found for query:', query);
      return [];
    }

    // Map repository results with enhanced details
    return data.items.map((item: any) => ({
      id: `repo-${item.id}`,
      title: item.full_name,
      type: 'repository', // Mark as repository type
      source: item.full_name,
      url: item.html_url,
      description: item.description || 'No description available',
      language: item.language || 'Unknown',
      stars: item.stargazers_count,
      forks: item.forks_count,
      watchers: item.watchers_count,
      timestamp: item.updated_at,
      owner: {
        login: item.owner.login,
        avatar_url: item.owner.avatar_url,
        url: item.owner.html_url
      },
      topics: item.topics || [],
      openIssues: item.open_issues_count,
      license: item.license ? item.license.name : null
    })) as SearchResult[];
  } catch (error: any) {
    console.error('Error fetching GitHub repository results:', error);

    // Handle specific error types
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        throw new Error('GitHub API authentication failed. Please check your API token.');
      } else if (status === 403) {
        throw new Error('GitHub API rate limit exceeded. Please try again later.');
      } else if (status === 422) {
        throw new Error('Invalid search query. Please check your search terms.');
      } else {
        throw new Error(`GitHub API error (${status}): ${error.response.data?.message || error.message}`);
      }
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error('Network error. Please check your internet connection.');
    } else {
      throw new Error(`Search failed: ${error.message}`);
    }
  }
}

// Function to fetch GitHub code search results with enhanced snippets
async function fetchGitHubCodeSnippets(query: string, filters: SearchFilters = defaultSearchFilters): Promise<SearchResult[]> {
  try {
    // Validate GitHub token
    if (!API_KEY_github) {
      throw new Error('GitHub API token is not configured. Please check your environment variables.');
    }

    // Validate query
    if (!query || query.trim().length === 0) {
      throw new Error('Search query cannot be empty');
    }

    // Construct the GitHub Code Search API URL
    const url = new URL(GITHUB_CODE_API);

    // Build the query string with filters
    let queryString = query.trim();

    // Add language filter if specified
    if (filters.language && filters.language !== 'all') {
      queryString += ` language:${filters.language}`;
    }

    // Add the query parameters
    url.searchParams.append('q', queryString);
    url.searchParams.append('per_page', '15'); // Increased to get more diverse results

    console.log('GitHub code search URL:', url.toString());

    // First fetch code search results
    const response = await axios.get(url.toString(), {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'Authorization': `token ${API_KEY_github}`,
        'User-Agent': 'SearchCenter-App'
      },
      timeout: 10000 // 10 second timeout
    });

    if (response.status !== 200) {
      throw new Error(`GitHub API request failed: ${response.status} ${response.statusText}`);
    }

    const data = response.data;

    if (!data || !Array.isArray(data.items)) {
      console.error('Invalid GitHub API response format:', data);
      throw new Error('Invalid response format from GitHub API');
    }

    if (data.items.length === 0) {
      console.log('No code results found for query:', query);
      return [];
    }

    // Process each code result to get the actual content with line numbers
    const codeResults = await Promise.all(data.items.map(async (item: any) => {
      // Get repository and file path details
      const repoFullName = item.repository.full_name;
      const [owner, repo] = repoFullName.split('/');
      const filePath = item.path;

      try {
        // Fetch the actual file content
        const contentResponse = await axios.get(`https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`, {
          headers: {
            'Accept': 'application/vnd.github.v3.raw',
            'Authorization': `token ${API_KEY_github}`,
            'User-Agent': 'SearchCenter-App'
          },
          timeout: 5000 // 5 second timeout for file content
        });

        if (contentResponse.status !== 200) {
          throw new Error(`Failed to fetch file content: ${contentResponse.statusText}`);
        }

        // Get file content as text
        const fileContent = contentResponse.data;

        // Split into lines for processing
        const lines = typeof fileContent === 'string' ? fileContent.split('\n') : [];

        // Get the file extension for language detection
        const fileExt = filePath.split('.').pop()?.toLowerCase() || '';
        let language = item.language || fileExt || 'Unknown';

        // Find lines that match the query
        const queryTerms = query.trim().split(/\s+/).filter(term => term.length > 2);
        const queryRegex = new RegExp(
          queryTerms.map(term => `(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`).join('|'),
          'i'
        );

        // Find matching line numbers
        const matchingLineIndices: number[] = [];
        lines.forEach((line, index) => {
          if (queryRegex.test(line)) {
            matchingLineIndices.push(index);
          }
        });

        // If no matches found, just return the first few lines
        if (matchingLineIndices.length === 0) {
          const snippetLines = lines.slice(0, 10);
          const lineNumbers = Array.from({ length: 10 }, (_, i) => i + 1);

          return {
            id: `${item.repository.id}-${item.sha}`,
            title: `${repoFullName}`,
            type: 'code',
            source: repoFullName,
            url: item.html_url,
            path: filePath,
            snippet: snippetLines.join('\n'),
            lineNumbers: lineNumbers,
            language: language,
            timestamp: item.repository.updated_at || new Date().toISOString(),
            stars: item.repository.stargazers_count,
            owner: {
              login: item.repository.owner.login,
              avatar_url: item.repository.owner.avatar_url
            }
          };
        }

        // Get context around each match (up to 2 lines before and after)
        const contextSize = 2;
        const snippetLines: string[] = [];
        const lineNumbers: number[] = [];

        let lastLineAdded = -1;

        for (const matchedLine of matchingLineIndices) {
          const startLine = Math.max(0, matchedLine - contextSize);
          const endLine = Math.min(lines.length - 1, matchedLine + contextSize);

          // If this snippet would overlap with the previous one, merge them
          if (startLine <= lastLineAdded + 1) {
            // Add lines from lastLineAdded+1 to endLine
            for (let i = lastLineAdded + 1; i <= endLine; i++) {
              snippetLines.push(lines[i]);
              lineNumbers.push(i + 1);
            }
          } else {
            // Add a separator if this isn't the first snippet
            if (snippetLines.length > 0) {
              snippetLines.push('...');
              lineNumbers.push(-1); // Use -1 to indicate a separator
            }

            // Add the new snippet
            for (let i = startLine; i <= endLine; i++) {
              snippetLines.push(lines[i]);
              lineNumbers.push(i + 1);
            }
          }

          lastLineAdded = endLine;
        }

        return {
          id: `${item.repository.id}-${item.sha}`,
          title: `${repoFullName}`,
          type: 'code',
          source: repoFullName,
          url: item.html_url,
          path: filePath,
          snippet: snippetLines.join('\n'),
          lineNumbers: lineNumbers,
          language: language,
          timestamp: item.repository.updated_at || new Date().toISOString(),
          stars: item.repository.stargazers_count,
          owner: {
            login: item.repository.owner.login,
            avatar_url: item.repository.owner.avatar_url
          }
        };
      } catch (contentError) {
        console.error(`Error fetching file content for ${repoFullName}/${filePath}:`, contentError);
        return null;
      }
    }));

    return codeResults.filter(result => result !== null) as SearchResult[];
  } catch (error: any) {
    console.error('Error fetching GitHub code search results:', error);

    // Handle specific error types
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        throw new Error('GitHub API authentication failed. Please check your API token.');
      } else if (status === 403) {
        throw new Error('GitHub API rate limit exceeded. Please try again later.');
      } else if (status === 422) {
        throw new Error('Invalid search query. Please check your search terms.');
      } else {
        throw new Error(`GitHub API error (${status}): ${error.response.data?.message || error.message}`);
      }
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error('Network error. Please check your internet connection.');
    } else {
      if (!query || query.trim().length === 0) {
        throw new Error('Search query cannot be empty');
      }

      // Construct the GitHub Code Search API URL
      const url = new URL(GITHUB_CODE_API);

      // Build the query string with filters
      let queryString = query.trim();

      // Add language filter if specified
      if (filters.language && filters.language !== 'all') {
        queryString += ` language:${filters.language}`;
      }

      // Add the query parameters
      url.searchParams.append('q', queryString);
      url.searchParams.append('per_page', '15'); // Increased to get more diverse results

      console.log('GitHub code search URL:', url.toString());

      // First fetch code search results
      const response = await axios.get(url.toString(), {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'Authorization': `token ${API_KEY_github}`,
          'User-Agent': 'SearchCenter-App'
        },
        timeout: 10000 // 10 second timeout
      });

      if (response.status !== 200) {
        throw new Error(`GitHub API request failed: ${response.status} ${response.statusText}`);
      }

      const data = response.data;

      if (!data || !Array.isArray(data.items)) {
        console.error('Invalid GitHub API response format:', data);
        throw new Error('Invalid response format from GitHub API');
      }

      if (data.items.length === 0) {
        console.log('No code results found for query:', query);
        return [];
      }

      // Process each code result to get the actual content with line numbers
      const codeResults = await Promise.all(data.items.map(async (item: any) => {
        // Get repository and file path details
        const repoFullName = item.repository.full_name;
        const [owner, repo] = repoFullName.split('/');
        const filePath = item.path;

        try {
          // Fetch the actual file content
          const contentResponse = await axios.get(`https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`, {
            headers: {
              'Accept': 'application/vnd.github.v3.raw',
              'Authorization': `token ${API_KEY_github}`,
              'User-Agent': 'SearchCenter-App'
            },
            timeout: 5000 // 5 second timeout for file content
          });

          if (contentResponse.status !== 200) {
            throw new Error(`Failed to fetch file content: ${contentResponse.statusText}`);
          }

          // Get file content as text
          const fileContent = contentResponse.data;

          // Split into lines for processing
          const lines = typeof fileContent === 'string' ? fileContent.split('\n') : [];

          // Get the file extension for language detection
          const fileExt = filePath.split('.').pop()?.toLowerCase() || '';
          let language = item.language || fileExt || 'Unknown';

          // Find lines that match the query
          const queryTerms = query.trim().split(/\s+/).filter(term => term.length > 2);
          const queryRegex = new RegExp(
            queryTerms.map(term => `(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`).join('|'),
            'i'
          );

          // Find matching line numbers
          const matchingLineIndices: number[] = [];
          lines.forEach((line, index) => {
            if (queryRegex.test(line)) {
              matchingLineIndices.push(index);
            }
          });

          // If no matches found, just return the first few lines
          if (matchingLineIndices.length === 0) {
            const snippetLines = lines.slice(0, 10);
            const lineNumbers = Array.from({ length: 10 }, (_, i) => i + 1);

            return {
              id: `${item.repository.id}-${item.sha}`,
              title: `${repoFullName}`,
              type: 'code',
              source: repoFullName,
              url: item.html_url,
              path: filePath,
              snippet: snippetLines.join('\n'),
              lineNumbers: lineNumbers,
              language: language,
              timestamp: item.repository.updated_at || new Date().toISOString(),
              stars: item.repository.stargazers_count,
              owner: {
                login: item.repository.owner.login,
                avatar_url: item.repository.owner.avatar_url
              }
            };
          }

          // Get context around each match (up to 2 lines before and after)
          const contextSize = 2;
          const snippetLines: string[] = [];
          const lineNumbers: number[] = [];

          let lastLineAdded = -1;

          for (const matchedLine of matchingLineIndices) {
            const startLine = Math.max(0, matchedLine - contextSize);
            const endLine = Math.min(lines.length - 1, matchedLine + contextSize);

            // If this snippet would overlap with the previous one, merge them
            if (startLine <= lastLineAdded + 1) {
              // Add lines from lastLineAdded+1 to endLine
              for (let i = lastLineAdded + 1; i <= endLine; i++) {
                snippetLines.push(lines[i]);
                lineNumbers.push(i + 1);
              }
            } else {
              // Add a separator if this isn't the first snippet
              if (snippetLines.length > 0) {
                snippetLines.push('...');
                lineNumbers.push(-1); // Use -1 to indicate a separator
              }

              // Add the new snippet
              for (let i = startLine; i <= endLine; i++) {
                snippetLines.push(lines[i]);
                lineNumbers.push(i + 1);
              }
            }

            lastLineAdded = endLine;
          }

          return {
            id: `${item.repository.id}-${item.sha}`,
            title: `${repoFullName}`,
            type: 'code',
            source: repoFullName,
            url: item.html_url,
            path: filePath,
            snippet: snippetLines.join('\n'),
            lineNumbers: lineNumbers,
            language: language,
            timestamp: item.repository.updated_at || new Date().toISOString(),
            stars: item.repository.stargazers_count,
            owner: {
              login: item.repository.owner.login,
              avatar_url: item.repository.owner.avatar_url
            }
          };
        } catch (contentError) {
          console.error(`Error fetching file content for ${repoFullName}/${filePath}:`, contentError);
          return null;
        }
      }));

      return codeResults.filter(result => result !== null) as SearchResult[];
    } catch (error: any) {
      console.error('Error fetching GitHub code search results:', error);

      // Handle specific error types
      if (error.response) {
        const status = error.response.status;
        if (status === 401) {
          throw new Error('GitHub API authentication failed. Please check your API token.');
        } else if (status === 403) {
          throw new Error('GitHub API rate limit exceeded. Please try again later.');
        } else if (status === 422) {
          throw new Error('Invalid search query. Please check your search terms.');
        } else {
          throw new Error(`GitHub API error (${status}): ${error.response.data?.message || error.message}`);
        }
      } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        throw new Error('Network error. Please check your internet connection.');
      } else {
        throw new Error(`Search failed: ${error.message}`);
      }
    }
  }

  // Helper to enforce timeout on promises
  const withTimeout = <T>(promise: Promise<T>, ms: number, name: string): Promise<T> => {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`${name} timed out`)), ms))
    ]);
  };

  // Enhanced fetchSearchResults function to combine all results and support tab filtering
  export async function fetchSearchResults(
    query: string,
    filters: SearchFilters = defaultSearchFilters,
    activeTab: 'all' | 'code' | 'repositories' | 'videos' | 'datasets' | 'papers' = 'all',
    userPlan: 'free' | 'pro' | 'unlimited' = 'free'
  ): Promise<{ results: SearchResult[], errors: string[] }> {
    try {
      console.log('Searching with query:', query, 'filters:', filters, 'tab:', activeTab, 'plan:', userPlan);

      // Validate input
      if (!query || query.trim().length === 0) {
        throw new Error('Search query cannot be empty');
      }

      // Define limits based on plan
      const limits = {
        free: { github: 15, other: 0 },
        pro: { github: 50, other: 30 },
        unlimited: { github: 100, other: 100 }
      };

      const currentLimit = limits[userPlan] || limits.free;

      let githubRepos: SearchResult[] = [];
      let codeSnippets: SearchResult[] = [];
      let youtubeVideos: SearchResult[] = [];
      let academicPapers: SearchResult[] = [];
      let datasets: SearchResult[] = [];
      let errors: string[] = [];

      // Fetch different types of results based on active tab
      const promises: Promise<any>[] = [];
      const TIMEOUT_MS = 18000; // 18 seconds (slightly less than App.tsx timeout)

      // Helper to check if source is allowed
      const isSourceAllowed = (sourceType: 'github' | 'other') => {
        if (userPlan === 'unlimited') return true;
        if (userPlan === 'pro') return true;
        // Free plan only allows GitHub
        return sourceType === 'github';
      };

      if (activeTab === 'all' || activeTab === 'repositories') {
        promises.push(
          withTimeout(fetchGitHubRepositories(query, filters), TIMEOUT_MS, 'GitHub Repositories')
            .then(results => results.slice(0, currentLimit.github))
            .catch(error => {
              console.error('Repository search failed:', error);
              errors.push(`GitHub Repositories: ${error.message}`);
              return [];
            })
        );
      } else {
        promises.push(Promise.resolve([]));
      }

      if (activeTab === 'all' || activeTab === 'code') {
        promises.push(
          withTimeout(fetchGitHubCodeSnippets(query, filters), TIMEOUT_MS, 'GitHub Code')
            .then(results => results.slice(0, currentLimit.github))
            .catch(error => {
              console.error('Code search failed:', error);
              errors.push(`GitHub Code: ${error.message}`);
              return [];
            })
        );
      } else {
        promises.push(Promise.resolve([]));
      }

      if ((activeTab === 'all' || activeTab === 'videos') && isSourceAllowed('other')) {
        promises.push(
          withTimeout(fetchYouTubeResults(query, currentLimit.other), TIMEOUT_MS, 'YouTube')
            .catch(error => {
              console.error('YouTube search failed:', error);
              errors.push(`YouTube: ${error.message}`);
              return [];
            })
        );
      } else {
        promises.push(Promise.resolve([]));
      }

      if ((activeTab === 'all' || activeTab === 'papers') && isSourceAllowed('other')) {
        promises.push(
          withTimeout(fetchAcademicPapers(query, currentLimit.other), TIMEOUT_MS, 'Academic Papers')
            .catch(error => {
              console.error('Academic papers search failed:', error);
              errors.push(`Academic Papers: ${error.message}`);
              return [];
            })
        );
      } else {
        promises.push(Promise.resolve([]));
      }

      if ((activeTab === 'all' || activeTab === 'datasets') && isSourceAllowed('other')) {
        promises.push(
          withTimeout(fetchDatasetResults(query, currentLimit.other), TIMEOUT_MS, 'Datasets')
            .catch(error => {
              console.error('Dataset search failed:', error);
              errors.push(`Datasets: ${error.message}`);
              return [];
            })
        );
      } else {
        promises.push(Promise.resolve([]));
      }

      // Execute all promises
      const results = await Promise.all(promises);
      githubRepos = results[0] || [];
      codeSnippets = results[1] || [];
      youtubeVideos = results[2] || [];
      academicPapers = results[3] || [];
      datasets = results[4] || [];

      console.log(`Found ${githubRepos.length} repository results, ${codeSnippets.length} code results, ${youtubeVideos.length} video results, ${academicPapers.length} paper results, and ${datasets.length} dataset results`);

      // Combine results based on active tab
      let combinedResults: SearchResult[] = [];

      if (activeTab === 'code') {
        combinedResults = [...codeSnippets];
      } else if (activeTab === 'repositories') {
        combinedResults = [...githubRepos];
      } else if (activeTab === 'videos') {
        combinedResults = [...youtubeVideos];
      } else if (activeTab === 'papers') {
        combinedResults = [...academicPapers];
      } else if (activeTab === 'datasets') {
        combinedResults = [...datasets];
      } else {
        // For 'all' tab, mix all results intelligently
        const maxPerType = Math.max(8, Math.floor(currentLimit.github / 2));
        combinedResults = [
          ...githubRepos.slice(0, maxPerType),
          ...codeSnippets.slice(0, maxPerType),
          ...youtubeVideos.slice(0, maxPerType),
          ...academicPapers.slice(0, maxPerType),
          ...datasets.slice(0, maxPerType)
        ];
      }

      // If no results found, check for critical errors only
      if (combinedResults.length === 0 && errors.length > 0) {
        // Check if it's a connectivity issue
        const isNetworkError = errors.some(error =>
          error.includes('Network error') ||
          error.includes('timeout') ||
          error.includes('connection')
        );

        if (isNetworkError) {
          throw new Error('Network connectivity issues detected. Please check your internet connection and try again.');
        }

        // Check if it's an API configuration issue
        const isApiError = errors.some(error =>
          error.includes('API key') ||
          error.includes('authentication') ||
          error.includes('configuration')
        );

        if (isApiError) {
          throw new Error('Search service configuration error. Some search features may be temporarily unavailable.');
        }
      }

      // Add unified result scores for better sorting
      combinedResults = combinedResults.map(result => {
        const score = calculateCombinedScore(result, query);
        return { ...result, score };
      });

      // Sort by score for better relevance
      combinedResults.sort((a, b) => (b.score || 0) - (a.score || 0));

      return { results: combinedResults, errors };
    } catch (error: any) {
      console.error('Error fetching combined search results:', error);

      // Throw a more user-friendly error message
      if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error('An unexpected error occurred while searching. Please try again.');
      }
    }
  }

  // Calculate a unified score for better sorting of combined results
  function calculateCombinedScore(result: SearchResult, query: string): number {
    let score = 0;

    // Base score from different metrics based on result type
    if (result.type === 'repository' || result.type === 'code') {
      // Base score from stars, if available
      if (result.stars) {
        score += Math.min(result.stars / 100, 50); // Cap at 50 points from stars
      }

      // Boost repositories slightly
      if (result.type === 'repository') {
        score += 10;
      }

      // Boost code results that have repository data
      if (result.type === 'code' && (result as any).hasRepoData) {
        score += 5;
      }
    } else if (result.type === 'video') {
      // Boost video results for recency and engagement
      score += 8;

      // Add score based on views and likes
      if (result.views) {
        const viewCount = typeof result.views === 'number' ? result.views : parseInt(result.views.toString()) || 0;
        score += Math.min(Math.log10(viewCount + 1) * 3, 20);
      }

      if (result.likes) {
        const likeCount = typeof result.likes === 'number' ? result.likes : parseInt(result.likes.toString()) || 0;
        score += Math.min(Math.log10(likeCount + 1) * 2, 15);
      }
    } else if (result.type === 'paper') {
      // Academic papers get high base score for quality
      score += 15;

      // Citation count is very important for papers
      const paperResult = result as any;
      if (paperResult.citationCount) {
        score += Math.min(Math.log10(paperResult.citationCount + 1) * 10, 40);
      }

      // Venue type bonus
      if (paperResult.venue) {
        const venue = paperResult.venue.toLowerCase();
        if (venue.includes('nature') || venue.includes('science') || venue.includes('cell')) {
          score += 20; // Top-tier journals
        } else if (venue.includes('ieee') || venue.includes('acm')) {
          score += 15; // Prestigious conferences
        } else if (!venue.includes('arxiv')) {
          score += 10; // Peer-reviewed venues
        }
      }
    } else if (result.type === 'dataset') {
      // Datasets get moderate base score
      score += 12;

      // Download count is important for datasets
      if (result.downloads) {
        score += Math.min(Math.log10(result.downloads + 1) * 8, 35);
      }

      // Popular formats get bonus
      if (result.format) {
        const format = result.format.toLowerCase();
        if (format.includes('csv') || format.includes('json')) {
          score += 10; // Standard formats
        } else if (format.includes('parquet')) {
          score += 8; // Efficient format
        }
      }

      // Size considerations (not too small, not too large)
      if (result.size) {
        const sizeStr = result.size.toLowerCase();
        if (sizeStr.includes('mb') && !sizeStr.includes('gb')) {
          score += 5; // Good size for analysis
        }
      }
    }

    // Boost based on text match relevance
    const queryTerms = query.toLowerCase().split(/\s+/);

    // Title match is important
    if (result.title) {
      const titleLower = result.title.toLowerCase();
      queryTerms.forEach(term => {
        if (titleLower.includes(term)) {
          score += 15;
          // Exact title match is even better
          if (titleLower === term) {
            score += 10;
          }
        }
      });
    }

    // Description match
    if (result.description) {
      const descLower = result.description.toLowerCase();
      queryTerms.forEach(term => {
        if (descLower.includes(term)) {
          score += 5;
        }
      });
    }

    // Code snippet match
    if (result.snippet) {
      const snippetLower = result.snippet.toLowerCase();
      queryTerms.forEach(term => {
        // Count occurrences in snippet
        const occurrences = (snippetLower.match(new RegExp(term, 'g')) || []).length;
        score += Math.min(occurrences * 2, 20); // Cap at 20 points from snippet matches
      });
    }

    // Tags match (important for datasets and papers)
    if (result.tags) {
      queryTerms.forEach(term => {
        const matchingTags = result.tags!.filter(tag => tag.toLowerCase().includes(term));
        score += matchingTags.length * 8; // Good boost for tag matches
      });
    }

    // Recent updates give a small boost
    if (result.timestamp) {
      const now = new Date();
      const updateDate = new Date(result.timestamp);
      const daysSinceUpdate = (now.getTime() - updateDate.getTime()) / (1000 * 60 * 60 * 24);

      if (daysSinceUpdate < 7) {
        score += 10; // Updated in the last week
      } else if (daysSinceUpdate < 30) {
        score += 5; // Updated in the last month
      } else if (daysSinceUpdate < 90) {
        score += 2; // Updated in the last 3 months
      }
    }

    return score;
  }