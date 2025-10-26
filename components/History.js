'use client';
import { useState, useEffect } from 'react';
import { Clock, TrendingUp, Download, Trash2, Eye } from 'lucide-react';
import { storage } from '@/lib/storage';
import { exportHistoryToCSV } from '@/lib/export';

export default function History({ onLoadSearch }) {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const data = storage.getHistory();
    setHistory(data);
  };

  const filterHistory = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    if (filter === 'today') {
      return history.filter(h => new Date(h.timestamp) >= today);
    } else if (filter === 'week') {
      return history.filter(h => new Date(h.timestamp) >= weekAgo);
    }
    return history;
  };

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all search history?')) {
      storage.clearHistory();
      setHistory([]);
    }
  };

  const filteredHistory = filterHistory();

  if (history.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <Clock className="mx-auto text-gray-400 mb-4" size={48} />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Search History Yet</h3>
        <p className="text-gray-600">
          Your past searches will appear here. Start by analyzing a query!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Clock size={20} />
            Search History
          </h3>
          <p className="text-sm text-gray-600 mt-1">{history.length} searches saved</p>
        </div>

        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
          </select>

          <button
            onClick={() => exportHistoryToCSV(history)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm"
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            onClick={handleClearHistory}
            className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition flex items-center gap-2 text-sm"
          >
            <Trash2 size={16} />
            Clear
          </button>
        </div>
      </div>

      <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center text-gray-600">
            No searches found for this time period.
          </div>
        ) : (
          filteredHistory.map((record) => {
            const { brandSummary } = record.analysis;
            const visibleBrands = Object.values(brandSummary).filter(b => b.visible).length;
            const totalBrands = Object.keys(brandSummary).length;
            const visibilityRate = ((visibleBrands / totalBrands) * 100).toFixed(0);

            return (
              <div
                key={record.id}
                className="px-6 py-4 hover:bg-gray-50 cursor-pointer transition"
                onClick={() => onLoadSearch(record)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium text-gray-900">{record.query}</h4>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        {visibilityRate}% visible
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {new Date(record.timestamp).toLocaleString()}
                      </span>
                      <span>
                        {visibleBrands}/{totalBrands} brands visible
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500">
                        {record.brands.join(', ')}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onLoadSearch(record);
                    }}
                    className="ml-4 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition flex items-center gap-1"
                  >
                    <Eye size={14} />
                    View
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
