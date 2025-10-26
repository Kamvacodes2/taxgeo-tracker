'use client';
import { useState, useEffect } from 'react';
import SearchForm from '@/components/SearchForm';
import Dashboard from '@/components/Dashboard';
import ResultsTable from '@/components/ResultsTable';
import History from '@/components/History';
import SavedQueries from '@/components/SavedQueries';
import { Search, Github, Linkedin, Clock, Bookmark, BarChart3 } from 'lucide-react';
import { storage } from '@/lib/storage';

export default function Home() {
  const [analysis, setAnalysis] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'analyze' | 'history' | 'saved'>('analyze');
  const [refreshKey, setRefreshKey] = useState(0);
  const [showAccessCodeModal, setShowAccessCodeModal] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [accessCodeError, setAccessCodeError] = useState('');
  const [requestsRemaining, setRequestsRemaining] = useState<number | null>(null);
  const [userTier, setUserTier] = useState<string>('free_tier');
  const [pendingRequest, setPendingRequest] = useState<{ query: string; brands: string[] } | null>(null);

  const handleAnalyze = async (query: string, brands: string[], retryWithCode = false) => {
    setIsLoading(true);
    setError(null);
    setActiveTab('analyze');

    try {
      const body: any = { query, brands };
      if (retryWithCode && accessCode) {
        body.accessCode = accessCode;
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 403 && data.requiresAccessCode) {
          setPendingRequest({ query, brands });
          setShowAccessCodeModal(true);
          setError(data.error);
          setIsLoading(false);
          return;
        }

        if (response.status === 429) {
          const resetTime = new Date(data.resetTime).toLocaleTimeString();
          setError(`${data.error} Reset time: ${resetTime}`);
          setIsLoading(false);
          return;
        }

        throw new Error(data.error || 'Analysis failed');
      }

      data.brands = brands;
      setAnalysis(data);

      if (data.meta) {
        setRequestsRemaining(data.meta.requestsRemaining);
        setUserTier(data.meta.tier);
      }

      storage.saveSearch(query, brands, data);
      setRefreshKey(prev => prev + 1);

      if (retryWithCode) {
        setShowAccessCodeModal(false);
        setAccessCode('');
        setPendingRequest(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to analyze query. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAccessCode = async () => {
    if (!accessCode.trim()) {
      setAccessCodeError('Please enter an access code');
      return;
    }

    setAccessCodeError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/validate-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accessCode: accessCode.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAccessCodeError(data.message || 'Invalid access code');
        setIsLoading(false);
        return;
      }

      if (pendingRequest) {
        await handleAnalyze(pendingRequest.query, pendingRequest.brands, true);
      } else {
        setShowAccessCodeModal(false);
        setAccessCode('');
        setError(null);
      }
    } catch (err) {
      setAccessCodeError('Failed to validate access code');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSearch = (record: any) => {
    setAnalysis(record.analysis);
    setActiveTab('analyze');
  };

  const handleSaveQuery = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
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
            <div className="flex items-center gap-3">
              {requestsRemaining !== null && userTier === 'free_tier' && (
                <div className="px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-xs font-medium text-amber-800">
                    {requestsRemaining} free {requestsRemaining === 1 ? 'request' : 'requests'} remaining
                  </p>
                </div>
              )}
              {userTier === 'basic' && (
                <div className="px-3 py-1.5 bg-purple-50 border border-purple-200 rounded-lg">
                  <p className="text-xs font-medium text-purple-800">
                    Basic Tier {requestsRemaining !== null && `(${requestsRemaining} left)`}
                  </p>
                </div>
              )}
              {userTier === 'lifetime' && (
                <div className="px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-xs font-medium text-green-800">👑 Lifetime Access</p>
                </div>
              )}
              <div className="flex gap-2">
              <a
                href="https://github.com/Kamvacodes2"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-600 hover:text-gray-900 transition"
                title="GitHub Profile"
              >
                <Github size={20} />
              </a>
              <a
                href="https://www.linkedin.com/in/mtika-kamva-soga-58547b291/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-600 hover:text-gray-900 transition"
                title="LinkedIn Profile"
              >
                <Linkedin size={20} />
              </a>
            </div>
          </div>
        </div>
        </div>
      </header>

      {showAccessCodeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
            <h3 className="text-xl font-bold mb-2 text-gray-900">Access Code Required</h3>
            <p className="text-sm text-gray-600 mb-4">
              {error?.includes('basic')
                ? "You've used all 5 requests from your basic tier. Request a new access code to continue."
                : "You've reached the free tier limit of 3 requests. Enter an access code to continue using TaxGEO Tracker."
              }
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-xs text-blue-800">
                <strong>Need an access code?</strong> Contact the owner at{' '}
                <a
                  href="https://www.linkedin.com/in/mtika-kamva-soga-58547b291/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-blue-900"
                >
                  LinkedIn
                </a>{' '}
                or{' '}
                <a
                  href="https://github.com/Kamvacodes2"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-blue-900"
                >
                  GitHub
                </a>
              </p>
            </div>
            <input
              type="text"
              value={accessCode}
              onChange={(e) => {
                setAccessCode(e.target.value);
                setAccessCodeError('');
              }}
              placeholder="Enter your access code"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
              disabled={isLoading}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmitAccessCode()}
            />
            {accessCodeError && (
              <p className="text-sm text-red-600 mb-3">{accessCodeError}</p>
            )}
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setShowAccessCodeModal(false);
                  setAccessCode('');
                  setAccessCodeError('');
                  setPendingRequest(null);
                }}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitAccessCode}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Validating...
                  </>
                ) : (
                  'Submit'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('analyze')}
                  className={`flex-1 px-6 py-3 text-sm font-medium transition flex items-center justify-center gap-2 ${
                    activeTab === 'analyze'
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <BarChart3 size={18} />
                  Analysis
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`flex-1 px-6 py-3 text-sm font-medium transition flex items-center justify-center gap-2 ${
                    activeTab === 'history'
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Clock size={18} />
                  History
                </button>
                <button
                  onClick={() => setActiveTab('saved')}
                  className={`flex-1 px-6 py-3 text-sm font-medium transition flex items-center justify-center gap-2 ${
                    activeTab === 'saved'
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Bookmark size={18} />
                  Saved Queries
                </button>
              </div>
            </div>

            {activeTab === 'analyze' && (
              <>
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
                    <Dashboard analysis={analysis} onSaveQuery={handleSaveQuery} />
                    <ResultsTable analysis={analysis} />
                  </>
                )}
              </>
            )}

            {activeTab === 'history' && (
              <History key={refreshKey} onLoadSearch={handleLoadSearch} />
            )}

            {activeTab === 'saved' && (
              <SavedQueries key={refreshKey} onRunQuery={handleAnalyze} />
            )}
          </div>
        </div>

        <div className="mt-12 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-8">
          <h3 className="font-semibold text-gray-900 mb-4 text-lg">Professional GEO Tracking & Automation</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">AI-Powered Analysis</h4>
              <p className="text-gray-700 leading-relaxed">
                Track brand visibility across AI search engines. Simulate and analyze how brands appear in generative search results.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Historical Tracking</h4>
              <p className="text-gray-700 leading-relaxed">
                Save searches automatically. View trends over time. Export data to CSV for reporting and analysis.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Automation Ready</h4>
              <p className="text-gray-700 leading-relaxed">
                Save queries for recurring tracking. Built with API-first architecture for easy integration and automation.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            Built by <span className="font-medium">Kamva</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
