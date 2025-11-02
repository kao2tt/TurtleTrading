
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import type { StockData, TradingPlan } from '../types';
import { BarChartIcon } from './icons/Icons';

interface PriceChartProps {
  historicalData: StockData[];
  plan: TradingPlan;
}

export const PriceChart: React.FC<PriceChartProps> = ({ historicalData, plan }) => {
  if (historicalData.length === 0) return null;

  const chartData = historicalData.map(d => ({
    ...d,
    date: d.date.substring(5), // Format to MM-DD
  }));

  const yDomain = [
    plan.stopLossPlan.initialStopLossPrice * 0.98,
    Math.max(...plan.entryPlan.map(e => e.price)) * 1.05
  ];

  return (
    <div className="bg-gray-800/80 p-4 sm:p-6 rounded-2xl border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <BarChartIcon className="w-6 h-6 text-emerald-400" />
        價格與策略可視化
      </h3>
      <div style={{ width: '100%', height: 400 }}>
        <ResponsiveContainer>
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
            <XAxis dataKey="date" stroke="#9ca3af" fontSize="12px" />
            <YAxis stroke="#9ca3af" fontSize="12px" domain={yDomain} tickFormatter={(value) => `$${Number(value).toFixed(2)}`} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(31, 41, 55, 0.8)',
                borderColor: '#4a5568',
                color: '#e5e7eb',
              }}
              labelStyle={{ fontWeight: 'bold' }}
            />
            <Legend wrapperStyle={{fontSize: "14px"}}/>
            <Line type="monotone" dataKey="close" name="收盤價" stroke="#8884d8" strokeWidth={2} dot={false}/>

            {plan.entryPlan.map((entry, index) => (
              <ReferenceLine 
                key={`entry-${index}`} 
                y={entry.price} 
                label={{ value: `建倉 ${index + 1}`, position: 'right', fill: '#34d399', fontSize: 12 }} 
                stroke="#34d399" 
                strokeDasharray="3 3" 
              />
            ))}
            
            <ReferenceLine 
              y={plan.stopLossPlan.initialStopLossPrice} 
              label={{ value: "初始停損", position: 'right', fill: '#f87171', fontSize: 12 }} 
              stroke="#f87171" 
              strokeDasharray="3 3" 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
