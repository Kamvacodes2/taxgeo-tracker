'use client';
import { useState } from 'react';
import { Search, Plus, X } from 'lucide-react';

export default function SearchForm({ onAnalyze, isLoading }) {
  const [query, setQuery] = useState('');
  const [brands, setBrands] = useState([
    'PwC',
    'Deloitte',
    'KPMG',
    'EY',
    'BDO'
  ]);
  const [newBrand, setNewBrand] = useState('');

  const handleAddBrand = () => {
    if (newBrand.trim() && !brands.includes(newBrand.trim())) {
      setBrands([...brands, newBrand.trim()]);
      setNewBrand('');
    }
  };

  const handleRemoveBrand = (brandToRemove) => {
    setBrands(brands.filter(b => b !== brandToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onAnalyze(query, brands);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search Query
        </label>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., best tax consultants Johannesburg"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Brands to Track
        </label>

        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newBrand}
            onChange={(e) => setNewBrand(e.target.value)}
            placeholder="Add a brand..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddBrand())}
          />
          <button
            type="button"
            onClick={handleAddBrand}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            disabled={isLoading}
          >
            <Plus size={20} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {brands.map(brand => (
            <span
              key={brand}
              className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
            >
              {brand}
              <button
                type="button"
                onClick={() => handleRemoveBrand(brand)}
                className="hover:text-blue-900"
                disabled={isLoading}
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !query.trim() || brands.length === 0}
        className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 font-medium"
      >
        {isLoading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            Analyzing...
          </>
        ) : (
          <>
            <Search size={20} />
            Analyze Brand Visibility
          </>
        )}
      </button>
    </form>
  );
}
