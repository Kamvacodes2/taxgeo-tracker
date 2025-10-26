const STORAGE_KEY = 'taxgeo_search_history';
const SAVED_QUERIES_KEY = 'taxgeo_saved_queries';

export const storage = {
  saveSearch(query, brands, analysis) {
    if (typeof window === 'undefined') return;

    const history = this.getHistory();
    const searchRecord = {
      id: Date.now(),
      query,
      brands,
      analysis,
      timestamp: new Date().toISOString(),
    };

    history.unshift(searchRecord);

    const trimmedHistory = history.slice(0, 50);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedHistory));
  },

  getHistory() {
    if (typeof window === 'undefined') return [];

    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading history:', error);
      return [];
    }
  },

  getQueryHistory(query) {
    const history = this.getHistory();
    return history.filter(record =>
      record.query.toLowerCase() === query.toLowerCase()
    );
  },

  clearHistory() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  },

  saveQuery(query, brands, nickname = '') {
    if (typeof window === 'undefined') return;

    const savedQueries = this.getSavedQueries();
    const queryRecord = {
      id: Date.now(),
      query,
      brands,
      nickname: nickname || query,
      savedAt: new Date().toISOString(),
    };

    savedQueries.push(queryRecord);
    localStorage.setItem(SAVED_QUERIES_KEY, JSON.stringify(savedQueries));

    return queryRecord;
  },

  getSavedQueries() {
    if (typeof window === 'undefined') return [];

    try {
      const data = localStorage.getItem(SAVED_QUERIES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading saved queries:', error);
      return [];
    }
  },

  deleteSavedQuery(id) {
    if (typeof window === 'undefined') return;

    const savedQueries = this.getSavedQueries();
    const filtered = savedQueries.filter(q => q.id !== id);
    localStorage.setItem(SAVED_QUERIES_KEY, JSON.stringify(filtered));
  },

  getTrendData(query, limit = 10) {
    const queryHistory = this.getQueryHistory(query);
    return queryHistory.slice(0, limit).reverse();
  },
};
