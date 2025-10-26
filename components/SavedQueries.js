'use client';
import { useState, useEffect } from 'react';
import { Bookmark, Play, Trash2, TrendingUp } from 'lucide-react';
import { storage } from '@/lib/storage';
import TrendChart from './TrendChart';

export default function SavedQueries({ onRunQuery }) {
  const [savedQueries, setSavedQueries] = useState([]);
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [selectedBrand, setSelectedBrand] = useState(null);

  useEffect(() => {
    loadSavedQueries();
  }, []);

  const loadSavedQueries = () => {
    const queries = storage.getSavedQueries();
    setSavedQueries(queries);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this saved query?')) {
      storage.deleteSavedQuery(id);
      loadSavedQueries();
      if (selectedQuery?.id === id) {
        setSelectedQuery(null);
        setSelectedBrand(null);
      }
    }
  };

  const handleViewTrend = (query) => {
    setSelectedQuery(query);
    if (query.brands.length > 0) {
      setSelectedBrand(query.brands[0]);
    }
  };

  const trendData = selectedQuery
    ? storage.getTrendData(selectedQuery.query)
    : [];

  if (savedQueries.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <Bookmark className="mx-auto text-gray-400 mb-4" size={48} />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Saved Queries</h3>
        <p className="text-gray-600">
          Save queries to track them over time and compare results.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Bookmark size={20} />
            Saved Queries
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Run saved queries to track changes over time
          </p>
        </div>

        <div className="divide-y divide-gray-200">
          {savedQueries.map((query) => {
            const history = storage.getQueryHistory(query.query);

            return (
              <div key={query.id} className="px-6 py-4 hover:bg-gray-50 transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1">
                      {query.nickname}
                    </h4>
                    <p className="text-sm text-gray-600 mb-2">
                      Query: "{query.query}"
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>Tracking: {query.brands.join(', ')}</span>
                      <span className="text-gray-400">•</span>
                      <span>{history.length} searches in history</span>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    {history.length > 1 && (
                      <button
                        onClick={() => handleViewTrend(query)}
                        className="px-3 py-1.5 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition flex items-center gap-1"
                      >
                        <TrendingUp size={14} />
                        Trend
                      </button>
                    )}

                    <button
                      onClick={() => onRunQuery(query.query, query.brands)}
                      className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition flex items-center gap-1"
                    >
                      <Play size={14} />
                      Run
                    </button>

                    <button
                      onClick={() => handleDelete(query.id)}
                      className="px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedQuery && trendData.length > 1 && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select brand to view trend:
            </label>
            <div className="flex flex-wrap gap-2">
              {selectedQuery.brands.map(brand => (
                <button
                  key={brand}
                  onClick={() => setSelectedBrand(brand)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    selectedBrand === brand
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>

          {selectedBrand && (
            <TrendChart trendData={trendData} brandName={selectedBrand} />
          )}
        </div>
      )}
    </div>
  );
}
