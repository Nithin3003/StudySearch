import axios from 'axios';

/**
 * Fetches query suggestions based on user input from a Gemini AI model
 * @param query The partial query text entered by the user
 * @returns An array of suggested search queries
 */
export async function fetchQuerySuggestions(query: string): Promise<string[]> {
  try {
    const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY;
    
    if (!geminiApiKey) {
      console.warn('Gemini API key not found, using smart mock suggestions');
      return generateSmartSuggestions(query);
    }

    // Call actual Gemini AI API with improved prompt
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiApiKey}`,
      {
        contents: [{
          parts: [{
            text: `You are a coding assistant helping developers search for programming solutions. Based on the partial search query "${query}", generate 5 helpful, specific search suggestions that a developer might want to search for. 

Focus on:
- Code examples and tutorials
- Best practices and patterns
- Common problems and solutions
- Framework-specific topics
- Debugging and optimization

Return only the suggestions, one per line, without numbering or extra formatting. Make them practical and actionable for developers.`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 200,
        }
      },
      {
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );

    const generatedText = response.data.candidates[0]?.content?.parts[0]?.text;
    if (generatedText) {
      const suggestions = generatedText
        .split('\n')
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 0 && s !== query && !s.match(/^\d+\./) && !s.startsWith('- '))
        .slice(0, 5);
      
      return suggestions.length > 0 ? suggestions : generateSmartSuggestions(query);
    }
    
    // Fallback to smart suggestions
    return generateSmartSuggestions(query);
  } catch (error) {
    console.error('Error fetching query suggestions from Gemini:', error);
    // Fallback to smart suggestions on error
    return generateSmartSuggestions(query);
  }
}

/**
 * Generates smart suggestions based on the input query
 * Enhanced version with better programming-focused suggestions
 */
function generateSmartSuggestions(query: string): string[] {
  const queryLower = query.toLowerCase();
  
  // Enhanced programming topics with better categorization
  const programmingTopics: { [key: string]: string[] } = {
    // JavaScript/TypeScript
    'javascript': [
      'javascript async await examples',
      'javascript promises tutorial',
      'javascript array methods',
      'javascript ES6 features',
      'javascript performance optimization'
    ],
    'js': [
      'javascript best practices',
      'javascript debugging techniques',
      'javascript design patterns',
      'javascript testing frameworks',
      'javascript modern features'
    ],
    'typescript': [
      'typescript interfaces vs types',
      'typescript generics tutorial',
      'typescript with react',
      'typescript configuration',
      'typescript migration guide'
    ],
    
    // React
    'react': [
      'react hooks examples',
      'react state management',
      'react performance optimization',
      'react custom hooks',
      'react context api'
    ],
    'hook': [
      'react hooks tutorial',
      'react useEffect examples',
      'react useState guide',
      'react custom hooks',
      'react hooks patterns'
    ],
    
    // Node.js
    'node': [
      'node.js express tutorial',
      'node.js authentication',
      'node.js performance',
      'node.js best practices',
      'node.js deployment'
    ],
    'express': [
      'express.js middleware',
      'express.js routing',
      'express.js authentication',
      'express.js error handling',
      'express.js with typescript'
    ],
    
    // Python
    'python': [
      'python data structures',
      'python web scraping',
      'python machine learning',
      'python automation scripts',
      'python django tutorial'
    ],
    'django': [
      'django rest framework',
      'django authentication',
      'django models tutorial',
      'django deployment',
      'django best practices'
    ],
    
    // Database
    'database': [
      'database design principles',
      'sql query optimization',
      'database indexing',
      'nosql vs sql',
      'database normalization'
    ],
    'sql': [
      'sql joins explained',
      'sql query optimization',
      'sql indexing strategies',
      'sql performance tuning',
      'sql best practices'
    ],
    
    // API
    'api': [
      'rest api design',
      'api authentication',
      'graphql vs rest',
      'api rate limiting',
      'api documentation'
    ],
    'rest': [
      'rest api best practices',
      'rest api testing',
      'rest api security',
      'rest api versioning',
      'rest api design patterns'
    ],
    
    // General programming
    'algorithm': [
      'sorting algorithms explained',
      'data structures tutorial',
      'time complexity analysis',
      'algorithm optimization',
      'common algorithms interview'
    ],
    'debug': [
      'debugging techniques',
      'debug tools',
      'debugging strategies',
      'error handling',
      'debugging best practices'
    ]
  };

  // Find matching topics
  let suggestions: string[] = [];
  
  for (const [topic, suggestions_list] of Object.entries(programmingTopics)) {
    if (queryLower.includes(topic)) {
      suggestions = [...suggestions, ...suggestions_list];
      break; // Use first match to avoid duplicates
    }
  }

  // If no specific topic match, generate contextual suggestions
  if (suggestions.length === 0) {
    suggestions = [
      `${query} tutorial`,
      `${query} examples`,
      `${query} best practices`,
      `${query} documentation`,
      `how to ${query}`
    ];
  }

  // Filter and clean suggestions
  return suggestions
    .filter(suggestion => suggestion.toLowerCase() !== queryLower)
    .filter(suggestion => suggestion.length > 0)
    .slice(0, 5);
}