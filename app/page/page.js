// app/page.js
'use client';
import { useState } from 'react';
import SearchForm from '@/components/SearchForm';
import Dashboard from '@/components/Dashboard';
import ResultsTable from '@/components/ResultsTable';
import { Search, Github, Linkedin } from 'lucide-react';

export default function Home() {
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async (query, brands) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query, brands }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data = await response.json();
      setAnalysis(data);
    } catch (err) {
      setError('Failed to analyze query. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Search className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">TaxGEO Tracker</h1>
                <p className="text-sm text-gray-600">Brand Visibility Monitor for Tax Consulting</p>
              </div>
            </div>
            <div className="flex gap-3">
              <a 
                href="https://github.com/yourusername" 
                target="_blank"
                className="p-2 text-gray-600 hover:text-gray-900 transition"
              >
                <Github size={20} />
              </a>
              <a 
                href="https://linkedin.com/in/yourusername" 
                target="_blank"
                className="p-2 text-gray-600 hover:text-gray-900 transition"
              >
                <Linkedin size={20} />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Search Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-6">
              <h2 className="text-lg font-semibold mb-4">Search Configuration</h2>
              <SearchForm onAnalyze={handleAnalyze} isLoading={isLoading} />
              
              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-2 space-y-6">
            {!analysis && !isLoading && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                <Search className="mx-auto text-gray-400 mb-4" size={48} />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Start Your Analysis
                </h3>
                <p className="text-gray-600">
                  Enter a search query and brands to track, then click "Analyze Brand Visibility"
                </p>
              </div>
            )}

            {isLoading && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Analyzing Search Results...
                </h3>
                <p className="text-gray-600">
                  Using AI to analyze brand visibility and competitive positioning
                </p>
              </div>
            )}

            {analysis && !isLoading && (
              <>
                <Dashboard analysis={analysis} />
                <ResultsTable analysis={analysis} />
              </>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-2">About This Tool</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            TaxGEO Tracker helps tax consulting firms monitor their brand visibility in search results. 
            Using AI-powered analysis, it simulates search engine behavior and provides insights into 
            competitive positioning - critical for Generative Engine Optimization (GEO) strategy.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            Built by <span className="font-medium">Kamva Mtika</span> • Showcasing AI & Automation Skills
          </p>
        </div>
      </footer>
    </div>
  );
}