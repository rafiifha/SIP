'use client'

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from 'recharts';

type ChartData = {
    label: string
    sales: number
    sma?: number
}

export default function SalesChart({ data, smaPrediction }: { data: ChartData[], smaPrediction: number }) {
    // Add prediction point to the future? Or just plot the trend.
    // Let's plot the history sales.

    return (
        <div className="h-64 w-full mt-4">
            <h4 className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Grafik Tren Penjualan</h4>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        labelStyle={{ color: '#64748b', fontSize: '12px', marginBottom: '4px' }}
                    />
                    <Area type="monotone" dataKey="sales" stroke="#8884d8" fillOpacity={1} fill="url(#colorSales)" name="Penjualan" />

                    {/* Reference Line for SMA Prediction */}
                    <ReferenceLine y={smaPrediction} label={{ position: 'right', value: 'SMA', fill: 'red', fontSize: 10 }} stroke="red" strokeDasharray="3 3" />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
