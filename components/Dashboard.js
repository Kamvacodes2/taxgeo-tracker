'use client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Eye, Target, Download, Bookmark } from 'lucide-react';
import { exportToCSV } from '@/lib/export';
import { storage } from '@/lib/storage';
import { useState } from 'react';

export default function Dashboard({ analysis, onSaveQuery }) {
  if (!analysis) return null;

  const { brandSummary, insights } = analysis;

  const chartData = Object.entries(brandSummary).map(([brand, data]) => ({
    brand,
    score: data.visible ? (51 - data.position) : 0,
    position: data.position || 'N/A',
    visible: data.visible
  }));

  const visibleBrands = Object.values(brandSummary).filter(b => b.visible).length;
  const totalBrands = Object.keys(brandSummary).length;
  const visibilityRate = ((visibleBrands / totalBrands) * 100).toFixed(0);

  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [queryNickname, setQueryNickname] = useState('');

  const handleSave = () => {
    const nickname = queryNickname || analysis.query;
    storage.saveQuery(analysis.query, analysis.brands || [], nickname);
    setShowSaveDialog(false);
    setQueryNickname('');
    if (onSaveQuery) onSaveQuery();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">Analysis Results</h3>
          <p className="text-sm text-gray-600">Query: {analysis.query}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSaveDialog(true)}
            className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition flex items-center gap-2 text-sm font-medium"
          >
            <Bookmark size={16} />
            Save Query
          </button>
          <button
            onClick={() => exportToCSV(analysis)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm font-medium"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {showSaveDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Save Query for Tracking</h3>
            <p className="text-sm text-gray-600 mb-4">
              Give this query a nickname to track its results over time
            </p>
            <input
              type="text"
              value={queryNickname}
              onChange={(e) => setQueryNickname(e.target.value)}
              placeholder={`e.g., "Monthly Tax Consultants Check" or leave blank to use query`}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setShowSaveDialog(false);
                  setQueryNickname('');
                }}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Eye className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Visible Brands</p>
              <p className="text-2xl font-bold">{visibleBrands}/{totalBrands}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <Target className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Visibility Rate</p>
              <p className="text-2xl font-bold">{visibilityRate}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUp className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Avg Position</p>
              <p className="text-2xl font-bold">
                {visibleBrands > 0
                  ? (Object.values(brandSummary)
                      .filter(b => b.visible)
                      .reduce((sum, b) => sum + b.position, 0) / visibleBrands).toFixed(1)
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Brand Visibility Score</h3>
          <div className="text-xs text-gray-500">
            Longer bars = Higher visibility
          </div>
        </div>

        {chartData.length > 10 ? (
          <ResponsiveContainer width="100%" height={Math.max(500, chartData.length * 40)}>
            <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 50, left: 150, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 50]} />
              <YAxis
                type="category"
                dataKey="brand"
                width={140}
                tick={{ fontSize: 13 }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
                        <p className="font-semibold">{data.brand}</p>
                        <p className="text-sm text-gray-600">
                          {data.visible
                            ? `Position: #${data.position} (Score: ${data.score}/50)`
                            : 'Not visible in top 50'}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey="score"
                fill="#3b82f6"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height={450}>
            <BarChart data={chartData} margin={{ top: 20, right: 50, left: 70, bottom: 100 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="brand"
                angle={-45}
                textAnchor="end"
                height={100}
                interval={0}
                tick={{ fontSize: 13 }}
              />
              <YAxis
                domain={[0, 50]}
                label={{
                  value: 'Visibility Score',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 10,
                  style: { textAnchor: 'middle' }
                }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
                        <p className="font-semibold">{data.brand}</p>
                        <p className="text-sm text-gray-600">
                          {data.visible
                            ? `Position: #${data.position} (Score: ${data.score}/50)`
                            : 'Not visible in top 50'}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey="score"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}

        <p className="text-sm text-gray-500 mt-4">
          * Score calculation: Position #1 = 50 points, Position #50 = 1 point, Not visible = 0 points
        </p>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">AI Insights</h3>
        <p className="text-gray-700 leading-relaxed">{insights}</p>
      </div>
    </div>
  );
}
