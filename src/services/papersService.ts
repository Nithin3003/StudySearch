import axios from 'axios';
import { SearchResult } from '../types';

// ArXiv API for academic papers
const ARXIV_API_URL = 'http://export.arxiv.org/api/query';
const SEMANTIC_SCHOLAR_API_URL = 'https://api.semanticscholar.org/graph/v1/paper/search';

// CrossRef API for DOI-based papers
const CROSSREF_API_URL = 'https://api.crossref.org/works';

export interface ArXivPaper {
  id: string;
  title: string;
  summary: string;
  authors: Array<{ name: string }>;
  published: string;
  updated: string;
  doi?: string;
  categories: string[];
  pdf_url?: string;
}

export interface SemanticScholarPaper {
  paperId: string;
  title: string;
  abstract: string;
  authors: Array<{ name: string }>;
  year: number;
  citationCount: number;
  url: string;
  venue: string;
  publicationDate: string;
}

// Fetch papers from ArXiv
async function fetchArXivPapers(query: string, maxResults: number = 10): Promise<SearchResult[]> {
  try {
    if (!query || query.trim().length === 0) {
      throw new Error('Search query cannot be empty');
    }

    // Clean and prepare query for ArXiv
    const cleanQuery = query.trim().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ');
    
    const response = await axios.get(ARXIV_API_URL, {
      params: {
        search_query: `all:${cleanQuery}`,
        start: 0,
        max_results: maxResults,
        sortBy: 'relevance',
        sortOrder: 'descending'
      },
      timeout: 15000,
      headers: {
        'User-Agent': 'SearchCenter-App/1.0'
      }
    });

    if (response.status !== 200) {
      throw new Error(`ArXiv API request failed: ${response.status} ${response.statusText}`);
    }

    // Parse XML response
    const xmlData = response.data;
    
    // Simple XML parsing for ArXiv entries
    const entries = extractArXivEntries(xmlData);
    
    if (entries.length === 0) {
      console.log('No ArXiv papers found for query:', query);
      return [];
    }

    return entries.map((paper, index) => {
      const arxivId = paper.id.split('/').pop() || `arxiv-${index}`;
      
      return {
        id: `arxiv-${arxivId}`,
        title: paper.title,
        type: 'paper' as const,
        source: 'ArXiv',
        url: paper.pdf_url || `https://arxiv.org/abs/${arxivId}`,
        snippet: paper.summary.substring(0, 300) + '...',
        description: paper.summary,
        timestamp: paper.published,
        // Paper-specific fields
        authors: paper.authors.map(a => a.name).join(', '),
        categories: paper.categories,
        doi: paper.doi,
        venue: 'ArXiv Preprint',
        citationCount: 0 // ArXiv doesn't provide citation counts
      } as SearchResult & {
        authors: string;
        categories: string[];
        doi?: string;
        venue: string;
        citationCount: number;
      };
    });
  } catch (error: any) {
    console.error('Error fetching ArXiv papers:', error);
    
    if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error('Network error: Unable to connect to ArXiv. Please check your internet connection.');
    } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      throw new Error('ArXiv request timed out. Please try again.');
    } else {
      throw new Error(`ArXiv search failed: ${error.message}`);
    }
  }
}

// Fetch papers from Semantic Scholar
async function fetchSemanticScholarPapers(query: string, maxResults: number = 10): Promise<SearchResult[]> {
  try {
    if (!query || query.trim().length === 0) {
      throw new Error('Search query cannot be empty');
    }

    const response = await axios.get(SEMANTIC_SCHOLAR_API_URL, {
      params: {
        query: query.trim(),
        limit: maxResults,
        fields: 'paperId,title,abstract,authors,year,citationCount,url,venue,publicationDate'
      },
      timeout: 15000,
      headers: {
        'User-Agent': 'SearchCenter-App/1.0'
      }
    });

    if (response.status !== 200) {
      throw new Error(`Semantic Scholar API request failed: ${response.status} ${response.statusText}`);
    }

    const data = response.data;
    
    if (!data || !Array.isArray(data.data)) {
      console.error('Invalid Semantic Scholar API response format:', data);
      return [];
    }

    if (data.data.length === 0) {
      console.log('No Semantic Scholar papers found for query:', query);
      return [];
    }

    return data.data.map((paper: SemanticScholarPaper) => ({
      id: `semantic-${paper.paperId}`,
      title: paper.title || 'Untitled Paper',
      type: 'paper' as const,
      source: 'Semantic Scholar',
      url: paper.url || `https://www.semanticscholar.org/paper/${paper.paperId}`,
      snippet: (paper.abstract || 'No abstract available').substring(0, 300) + '...',
      description: paper.abstract || 'No abstract available',
      timestamp: paper.publicationDate || `${paper.year}-01-01`,
      // Paper-specific fields
      authors: paper.authors?.map(a => a.name).join(', ') || 'Unknown Authors',
      venue: paper.venue || 'Unknown Venue',
      citationCount: paper.citationCount || 0,
      year: paper.year
    })) as SearchResult[];
  } catch (error: any) {
    console.error('Error fetching Semantic Scholar papers:', error);
    
    if (error.response) {
      const status = error.response.status;
      if (status === 429) {
        throw new Error('Semantic Scholar API rate limit exceeded. Please try again later.');
      } else if (status >= 500) {
        throw new Error('Semantic Scholar service is temporarily unavailable. Please try again later.');
      }
    }
    
    if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error('Network error: Unable to connect to Semantic Scholar. Please check your internet connection.');
    } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      throw new Error('Semantic Scholar request timed out. Please try again.');
    } else {
      throw new Error(`Semantic Scholar search failed: ${error.message}`);
    }
  }
}

// Main function to fetch academic papers from multiple sources
export async function fetchAcademicPapers(query: string, maxResults: number = 15): Promise<SearchResult[]> {
  try {
    console.log('Searching for academic papers with query:', query);
    
    if (!query || query.trim().length === 0) {
      throw new Error('Search query cannot be empty');
    }

    const resultsPerSource = Math.ceil(maxResults / 2);
    let allResults: SearchResult[] = [];
    let errors: string[] = [];

    // Fetch from multiple sources in parallel
    const promises = [
      fetchArXivPapers(query, resultsPerSource).catch(error => {
        console.error('ArXiv search failed:', error);
        errors.push(`ArXiv: ${error.message}`);
        return [];
      }),
      fetchSemanticScholarPapers(query, resultsPerSource).catch(error => {
        console.error('Semantic Scholar search failed:', error);
        errors.push(`Semantic Scholar: ${error.message}`);
        return [];
      })
    ];

    const results = await Promise.all(promises);
    const arxivResults = results[0] || [];
    const semanticResults = results[1] || [];

    // Combine results
    allResults = [...arxivResults, ...semanticResults];

    // Remove duplicates based on title similarity
    allResults = removeDuplicatePapers(allResults);

    // Sort by relevance and citation count
    allResults.sort((a, b) => {
      const aCitations = (a as any).citationCount || 0;
      const bCitations = (b as any).citationCount || 0;
      
      // Combine citation count with recency
      const aScore = aCitations + (new Date(a.timestamp).getTime() / 1000000000); // Add recency factor
      const bScore = bCitations + (new Date(b.timestamp).getTime() / 1000000000);
      
      return bScore - aScore;
    });

    // Limit to requested number of results
    allResults = allResults.slice(0, maxResults);

    if (allResults.length === 0) {
      if (errors.length > 0) {
        throw new Error(`Paper search failed: ${errors.join('; ')}`);
      } else {
        throw new Error(`No academic papers found for "${query}". Try different search terms or check spelling.`);
      }
    }

    console.log(`Found ${allResults.length} academic papers`);
    return allResults;
  } catch (error: any) {
    console.error('Error fetching academic papers:', error);
    
    if (error.message && !error.message.includes('Paper search failed')) {
      throw error;
    } else {
      throw new Error('Academic paper search failed due to an unexpected error. Please try again.');
    }
  }
}

// Helper function to extract ArXiv entries from XML
function extractArXivEntries(xmlData: string): ArXivPaper[] {
  try {
    const entries: ArXivPaper[] = [];
    
    // Simple regex-based XML parsing (for production, consider using a proper XML parser)
    const entryMatches = xmlData.match(/<entry>([\s\S]*?)<\/entry>/g) || [];
    
    entryMatches.forEach((entry, index) => {
      try {
        const idMatch = entry.match(/<id>(.*?)<\/id>/);
        const titleMatch = entry.match(/<title>(.*?)<\/title>/);
        const summaryMatch = entry.match(/<summary>(.*?)<\/summary>/);
        const publishedMatch = entry.match(/<published>(.*?)<\/published>/);
        const updatedMatch = entry.match(/<updated>(.*?)<\/updated>/);
        
        // Extract authors
        const authorMatches = entry.match(/<author>[\s\S]*?<name>(.*?)<\/name>[\s\S]*?<\/author>/g) || [];
        const authors = authorMatches.map(authorMatch => {
          const nameMatch = authorMatch.match(/<name>(.*?)<\/name>/);
          return { name: nameMatch ? nameMatch[1].trim() : 'Unknown' };
        });
        
        // Extract categories
        const categoryMatches = entry.match(/<category term="(.*?)"/g) || [];
        const categories = categoryMatches.map(catMatch => {
          const termMatch = catMatch.match(/term="(.*?)"/);
          return termMatch ? termMatch[1] : '';
        }).filter(Boolean);
        
        // Try to extract DOI
        const doiMatch = entry.match(/<arxiv:doi>(.*?)<\/arxiv:doi>/);
        
        if (idMatch && titleMatch && summaryMatch && publishedMatch) {
          const arxivId = idMatch[1].split('/').pop() || `entry-${index}`;
          
          entries.push({
            id: idMatch[1],
            title: titleMatch[1].replace(/\s+/g, ' ').trim(),
            summary: summaryMatch[1].replace(/\s+/g, ' ').trim(),
            authors: authors,
            published: publishedMatch[1],
            updated: updatedMatch ? updatedMatch[1] : publishedMatch[1],
            doi: doiMatch ? doiMatch[1] : undefined,
            categories: categories,
            pdf_url: `https://arxiv.org/pdf/${arxivId}.pdf`
          });
        }
      } catch (entryError) {
        console.warn('Failed to parse ArXiv entry:', entryError);
      }
    });
    
    return entries;
  } catch (error) {
    console.error('Error parsing ArXiv XML:', error);
    return [];
  }
}

// Helper function to remove duplicate papers based on title similarity
function removeDuplicatePapers(papers: SearchResult[]): SearchResult[] {
  const seen = new Set<string>();
  const result: SearchResult[] = [];
  
  for (const paper of papers) {
    // Normalize title for comparison
    const normalizedTitle = paper.title
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    
    if (!seen.has(normalizedTitle)) {
      seen.add(normalizedTitle);
      result.push(paper);
    }
  }
  
  return result;
}
