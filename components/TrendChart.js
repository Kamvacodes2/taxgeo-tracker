'use client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

export default function TrendChart({ trendData, brandName }) {
  if (!trendData || trendData.length === 0) {
    return null;
  }

  const chartData = trendData.map(record => {
    const brandData = record.analysis.brandSummary[brandName];
    const date = new Date(record.timestamp);

    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullDate: date.toLocaleString(),
      score: brandData?.visible ? (51 - brandData.position) : 0,
      position: brandData?.position || 'N/A',
      visible: brandData?.visible || false,
    };
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="text-blue-600" size={20} />
        <h3 className="text-lg font-semibold">
          Visibility Trend: {brandName}
        </h3>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 50, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis
            domain={[0, 50]}
            label={{
              value: 'Visibility Score',
              angle: -90,
              position: 'insideLeft',
              offset: 5,
              style: { textAnchor: 'middle' }
            }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
                    <p className="font-semibold text-sm">{data.fullDate}</p>
                    <p className="text-sm text-gray-600">
                      {data.visible
                        ? `Position: #${data.position} (Score: ${data.score}/50)`
                        : 'Not visible in top 50 results'}
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#3b82f6"
            strokeWidth={2}
            name="Visibility Score"
            dot={{ fill: '#3b82f6', r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>

      <p className="text-sm text-gray-500 mt-2">
        * Tracking visibility changes for "{brandName}" over time
      </p>
    </div>
  );
}
