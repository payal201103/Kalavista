import { useState, useEffect, useCallback } from 'react';

export interface SearchSuggestion {
  query: string;
  type: 'recent' | 'popular' | 'product';
}

export function useSearchSuggestions() {
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Load recent searches from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('recentSearches');
      if (stored) {
        try {
          setRecentSearches(JSON.parse(stored));
        } catch (error) {
          console.error('Error parsing recent searches:', error);
        }
      }
    }
  }, []);

  // Add a search to recent searches
  const addRecentSearch = useCallback((query: string) => {
    if (!query.trim()) return;
    
    setRecentSearches(prev => {
      const trimmedQuery = query.trim().toLowerCase();
      const filtered = prev.filter(search => search.toLowerCase() !== trimmedQuery);
      const updated = [query.trim(), ...filtered].slice(0, 5); // Keep only 5 recent searches
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('recentSearches', JSON.stringify(updated));
      }
      
      return updated;
    });
  }, []);

  // Clear all recent searches
  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('recentSearches');
    }
  }, []);

  // Get popular search suggestions (these could come from an API in a real app)
  const getPopularSearches = useCallback((): string[] => {
    return [
      'shirts',
      'dresses',
      'shoes',
      'jackets',
      'accessories',
      'bags',
      'jeans',
      'sneakers'
    ];
  }, []);

  return {
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    getPopularSearches,
  };
}
