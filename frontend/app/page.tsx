'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsApi, IntervalMetric } from '@/lib/api';
import { TrendingDown, TrendingUp, Clock, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import { useState } from 'react';

export default function DashboardPage() {
  const [yMaxLimit, setYMaxLimit] = useState(800);
  const [targetLine, setTargetLine] = useState(400);

  // Fetch interval metrics
  const { data: intervals, isLoading: intervalsLoading } = useQuery({
    queryKey: ['intervals'],
    queryFn: async () => {
      const res = await analyticsApi.getIntervals();
      return res.data;
    },
  });

  // Fetch latest metrics
  const { data: latest, isLoading: latestLoading } = useQuery({
    queryKey: ['latest-metrics'],
    queryFn: async () => {
      const res = await analyticsApi.getLatest();
      return res.data;
    },
  });

  if (intervalsLoading || latestLoading) {
    return <div className="text-white">載入中...</div>;
  }

  if (!intervals || intervals.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-300 text-lg mb-4">資料不足，請先新增至少兩筆快照。</p>
        <a href="/snapshots" className="text-purple-400 hover:text-purple-300 underline">
          前往新增快照
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-white mb-2">📊 區間分析儀表板</h1>
        <p className="text-slate-400">Fixed Scale Finance Monitor</p>
      </div>

      {/* KPI Cards */}
      {latest && (
        <>
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white mb-4">
              🏁 最新區間: {latest.period_label}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <KPICard
              title="目前總資產"
              value={`$${latest.total_assets.toLocaleString()}`}
              icon={<DollarSign className="text-green-400" />}
              trend="neutral"
            />
            <KPICard
              title="🍔 平均日消耗"
              value={`$${latest.burn_rate_variable}`}
              subtitle={`目標 < $${targetLine}`}
              icon={<TrendingDown className={latest.burn_rate_variable > targetLine ? "text-red-400" : "text-green-400"} />}
              trend={latest.burn_rate_variable > targetLine ? "danger" : "safe"}
            />
            <KPICard
              title="⏳ 預估存活"
              value={`${latest.runway_days} 天`}
              icon={<Clock className="text-blue-400" />}
              trend="neutral"
            />
          </div>
        </>
      )}

      {/* Chart Settings */}
      <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">⚙️ 圖表設定</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Y 軸固定上限 (日均支出): {yMaxLimit}
            </label>
            <input
              type="range"
              min="100"
              max="2000"
              step="100"
              value={yMaxLimit}
              onChange={(e) => setYMaxLimit(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              日均預算警戒線: {targetLine}
            </label>
            <input
              type="range"
              min="100"
              max="1000"
              step="50"
              value={targetLine}
              onChange={(e) => setTargetLine(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
        <h2 className="text-2xl font-semibold text-white mb-6">📅 歷史區間比較 (固定尺度)</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={intervals}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="end_date"
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8' }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8' }}
              domain={[0, yMaxLimit]}
              label={{ value: '日均變動支出 ($)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #475569',
                borderRadius: '8px',
                color: '#e2e8f0'
              }}
            />
            <ReferenceLine
              y={targetLine}
              stroke="#fff"
              strokeDasharray="5 5"
              label={{ value: `目標線 $${targetLine}`, fill: '#fff', position: 'right' }}
            />
            <Bar dataKey="burn_rate_variable">
              {intervals.map((entry: IntervalMetric, index: number) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.burn_rate_variable > targetLine ? '#ef4444' : '#10b981'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-slate-400 mt-4">
          圖表 Y 軸已固定顯示 0 ~ {yMaxLimit}。白色虛線為警戒線 (${targetLine})。
        </p>
      </div>

      {/* Data Table */}
      <details className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
        <summary className="text-lg font-semibold text-white cursor-pointer">
          詳細數據表
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
            <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
              <tr>
                <th className="px-4 py-3">區間</th>
                <th className="px-4 py-3">天數</th>
                <th className="px-4 py-3">日均變動支出</th>
                <th className="px-4 py-3">日均總支出</th>
                <th className="px-4 py-3">總資產</th>
                <th className="px-4 py-3">狀態</th>
              </tr>
            </thead>
            <tbody>
              {intervals.map((interval: IntervalMetric, idx: number) => (
                <tr key={idx} className="border-b border-slate-700">
                  <td className="px-4 py-3">{interval.period_label}</td>
                  <td className="px-4 py-3">{interval.days}</td>
                  <td className="px-4 py-3">${interval.burn_rate_variable}</td>
                  <td className="px-4 py-3">${interval.burn_rate_total}</td>
                  <td className="px-4 py-3">${interval.total_assets.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${interval.status === 'Safe' ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                      {interval.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function KPICard({
  title,
  value,
  subtitle,
  icon,
  trend
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  trend: 'safe' | 'danger' | 'neutral';
}) {
  const trendColors = {
    safe: 'border-green-500/50',
    danger: 'border-red-500/50',
    neutral: 'border-slate-700/50',
  };

  return (
    <div className={`bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border ${trendColors[trend]}`}>
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-sm font-medium text-slate-400">{title}</h3>
        {icon}
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
    </div>
  );
}
