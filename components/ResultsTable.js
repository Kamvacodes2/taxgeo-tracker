'use client';
import { useState } from 'react';
import { ExternalLink, Target, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ResultsTable({ analysis }) {
  if (!analysis || !analysis.searchResults) return null;

  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 10;

  const trackedBrandsInResults = analysis.searchResults.filter(r => {
    return r.isTracked === true || (r.isTracked === undefined && r.brand);
  }).length;
  const totalResults = analysis.searchResults.length;

  const totalPages = Math.ceil(totalResults / resultsPerPage);
  const startIndex = (currentPage - 1) * resultsPerPage;
  const endIndex = startIndex + resultsPerPage;
  const currentResults = analysis.searchResults.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };

  const handlePageClick = (pageNum) => {
    setCurrentPage(pageNum);
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Search Results Preview</h3>
            <p className="text-sm text-gray-600 mt-1">
              Query: <span className="font-medium">{analysis.query}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
            <Target size={16} className="text-blue-600" />
            <span className="text-sm font-medium text-blue-900">
              {trackedBrandsInResults} tracked brands found in top {totalResults} results
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Position
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Snippet
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Brand
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentResults.map((result) => {
              const isTracked = result.isTracked === true || (result.isTracked === undefined && result.brand);
              const brandName = result.brand || 'Unknown';

              return (
                <tr
                  key={result.position}
                  className={`hover:bg-gray-50 ${isTracked ? 'bg-green-50/30' : ''}`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">#{result.position}</span>
                      {isTracked && (
                        <Target size={14} className="text-green-600" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="flex items-center gap-2">
                      {result.title}
                      <ExternalLink size={14} className="text-gray-400" />
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-md">
                    {result.snippet}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {brandName && brandName !== 'Unknown' ? (
                      isTracked ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full border border-green-200">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-600"></div>
                          {brandName}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-600 font-medium">
                          {brandName}
                        </span>
                      )
                    ) : (
                      <span className="text-xs text-gray-400 font-medium">
                        —
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-600"></div>
              <span className="text-gray-600">Tracked brand (highlighted)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-600 font-medium px-2 py-0.5 bg-gray-100 rounded">Brand</span>
              <span className="text-gray-600">Other competitors</span>
            </div>
          </div>
          <span className="text-gray-500">
            All brands shown - tracked brands highlighted in green
          </span>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="px-6 py-4 bg-white border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing results <span className="font-medium">{startIndex + 1}</span> to{' '}
            <span className="font-medium">{Math.min(endIndex, totalResults)}</span> of{' '}
            <span className="font-medium">{totalResults}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <div className="flex gap-1">
              {getPageNumbers().map((pageNum, idx) => {
                if (pageNum === '...') {
                  return (
                    <span key={`ellipsis-${idx}`} className="px-3 py-1.5 text-gray-500">
                      ...
                    </span>
                  );
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageClick(pageNum)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                      currentPage === pageNum
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
