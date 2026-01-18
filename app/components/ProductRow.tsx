'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import SalesChart from './SalesChart'
import SalesHistory from './SalesHistory' // Define types
type PeriodSales = {
    date: Date;
    weekNum: number;
    label: string;
    total: number;
    details: any[];
};

type Props = {
    barang: {
        id: number;
        nama: string;
        stok: number;
        satuan: string;
        stokAman?: number; // Optional in type for robustness
    };
    mingguBerjalanLabel: string;
    totalPenjualan: number; // Ini sekarang adalah SMA
    stok: number;
    status: 'AMAN' | 'KURANG';
    rekomendasi: number;
    penjelasan: string;
    dailySales: PeriodSales[];
    safetyStock: number;
}

export default function ProductRow({ barang, mingguBerjalanLabel, totalPenjualan, stok, status, rekomendasi, penjelasan, dailySales, safetyStock }: Props) {
    const [isOpen, setIsOpen] = useState(false)
    const [mounted, setMounted] = useState(false)

    // Only render portal on client side
    useEffect(() => {
        setMounted(true)
    }, [])

    // Prepare chart data
    const chartData = dailySales.map(item => ({
        label: item.label,
        sales: item.total
    }));

    // Modal content (will be portaled to body)
    const modalContent = isOpen && mounted ? createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-200">
                {/* Header */}
                <div className="p-5 border-b border-slate-100 flex justify-between items-start bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                    <div>
                        <h3 className="text-xl font-bold">{barang.nama}</h3>
                        <p className="text-blue-100 text-sm mt-0.5">{barang.satuan}</p>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-4 gap-3 p-4 bg-slate-50 border-b border-slate-100">
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-slate-100">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wide">Stok</p>
                        <p className="text-xl font-bold text-slate-800">{stok}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-slate-100">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wide">Kebutuhan</p>
                        <p className="text-xl font-bold text-blue-600">{Math.round(totalPenjualan)}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-slate-100">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wide">Status</p>
                        <p className={`text-sm font-bold ${status === 'AMAN' ? 'text-emerald-600' : 'text-red-600'}`}>
                            {status === 'AMAN' ? '✓ Aman' : '⚠ Kurang'}
                        </p>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-slate-100">
                        <p className="text-[10px] text-slate-400 uppercase tracking-wide">Beli</p>
                        <p className={`text-xl font-bold ${rekomendasi > 0 ? 'text-red-600' : 'text-slate-300'}`}>
                            {rekomendasi > 0 ? `+${rekomendasi}` : '—'}
                        </p>
                    </div>
                </div>

                {/* Content Scrollable - ALL CONTENT HERE */}
                <div className="p-5 overflow-y-auto space-y-6 flex-1">

                    {/* Penjelasan Teknis */}
                    <div className="px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <p className="text-sm text-amber-800">
                            <span className="font-semibold">💡 Ringkasan:</span> {penjelasan}
                        </p>
                    </div>

                    {/* INSIGHT UNTUK KEPUTUSAN */}
                    <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-5 border border-slate-200">
                        <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                            📋 Insight Pengambilan Keputusan
                        </h4>

                        <div className="space-y-4 text-sm">
                            {/* Fakta Kunci */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white rounded-lg p-3 border border-slate-200">
                                    <p className="text-slate-500 text-xs mb-1">Periode Analisis</p>
                                    <p className="font-bold text-slate-800">{mingguBerjalanLabel}</p>
                                </div>
                                <div className="bg-white rounded-lg p-3 border border-slate-200">
                                    <p className="text-slate-500 text-xs mb-1">Rata-rata Penjualan</p>
                                    <p className="font-bold text-blue-600">{Math.round(totalPenjualan)} unit/minggu</p>
                                </div>
                                <div className="bg-white rounded-lg p-3 border border-slate-200">
                                    <p className="text-slate-500 text-xs mb-1">Stok Tersedia</p>
                                    <p className="font-bold text-slate-800">{stok} unit</p>
                                </div>
                                <div className="bg-white rounded-lg p-3 border border-slate-200">
                                    <p className="text-slate-500 text-xs mb-1">Total Kebutuhan</p>
                                    <p className="font-bold text-slate-800">{Math.ceil(totalPenjualan) + safetyStock} unit</p>
                                    <p className="text-[10px] text-slate-400">(Rata-rata + Stok Pengaman)</p>
                                </div>
                            </div>

                            {/* Kesimpulan & Aksi */}
                            <div className={`rounded-xl p-4 ${status === 'AMAN' ? 'bg-emerald-50 border-2 border-emerald-200' : 'bg-red-50 border-2 border-red-200'}`}>
                                {status === 'AMAN' ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl">✅</span>
                                            <p className="font-bold text-emerald-800 text-lg">Stok Anda Mencukupi</p>
                                        </div>
                                        <p className="text-emerald-700">
                                            Dengan stok {stok} unit, Anda masih memiliki cadangan yang cukup untuk
                                            memenuhi permintaan rata-rata {Math.round(totalPenjualan)} unit per minggu.
                                        </p>
                                        <div className="bg-emerald-100 rounded-lg p-3 mt-2">
                                            <p className="font-semibold text-emerald-800">
                                                👍 Tidak perlu melakukan pembelian saat ini.
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl">⚠️</span>
                                            <p className="font-bold text-red-800 text-lg">Stok Anda Kurang</p>
                                        </div>
                                        <p className="text-red-700">
                                            Stok saat ini ({stok} unit) tidak cukup untuk memenuhi kebutuhan
                                            ({Math.ceil(totalPenjualan) + safetyStock} unit termasuk cadangan pengaman).
                                        </p>
                                        <div className="bg-red-100 rounded-lg p-3 mt-2">
                                            <p className="font-semibold text-red-800 text-lg">
                                                🛒 Segera lakukan pembelian <u className="text-xl">{rekomendasi} unit</u>
                                            </p>
                                            <p className="text-red-600 text-xs mt-1">
                                                Agar stok mencukupi untuk periode mendatang dan tetap ada cadangan pengaman.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Section 1: Chart */}
                    <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
                        <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                            <span className="bg-indigo-100 text-indigo-700 p-1 rounded">📊</span> Tren Penjualan & Prediksi
                        </h4>
                        <div className="h-64">
                            {chartData.length > 1 ? (
                                <SalesChart data={chartData} smaPrediction={totalPenjualan} />
                            ) : (
                                <div className="h-full flex items-center justify-center text-slate-400 text-sm italic border-2 border-dashed rounded-lg border-slate-100">
                                    Data belum cukup untuk grafik
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Section 2: History & Management */}
                    <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
                        <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                            <span className="bg-emerald-100 text-emerald-700 p-1 rounded">📝</span> Riwayat Transaksi (Per Minggu)
                        </h4>
                        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
                            <SalesHistory data={dailySales} />
                        </div>
                    </div>

                </div>
            </div>
            {/* Backdrop click to close */}
            <div className="absolute inset-0 -z-10" onClick={() => setIsOpen(false)} />
        </div>,
        document.body
    ) : null;

    return (
        <>
            <tr className="hover:bg-blue-50/50 transition-all duration-200 border-b border-slate-100 group">
                {/* Nama Produk */}
                <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                            {barang.nama.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p className="font-semibold text-slate-800">{barang.nama}</p>
                            <p className="text-[11px] text-slate-400">{barang.satuan}</p>
                        </div>
                    </div>
                </td>

                {/* Minggu Berjalan */}
                <td className="px-4 py-4 text-center">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                        {mingguBerjalanLabel}
                    </span>
                </td>

                {/* Estimate (SMA) */}
                <td className="px-4 py-4 text-center">
                    <div className="text-lg font-bold text-blue-600">{Math.round(totalPenjualan)}</div>
                    <div className="text-[10px] text-slate-400">avg/minggu (SMA)</div>
                </td>

                {/* Stok Saat Ini */}
                <td className="px-4 py-4 text-center">
                    <div className="text-lg font-bold text-slate-700">{stok}</div>
                    <div className="text-[10px] text-slate-400">tersedia</div>
                </td>

                {/* Status Stok */}
                <td className="px-4 py-4 text-center">
                    {status === 'AMAN' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                            ✓ Aman
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-100 text-red-700 text-xs font-bold animate-pulse">
                            ⚠ Kurang
                        </span>
                    )}
                </td>

                {/* Rekomendasi (Q) */}
                <td className="px-4 py-4 text-center">
                    {rekomendasi > 0 ? (
                        <div className="inline-flex flex-col items-center">
                            <span className="text-lg font-bold text-red-600">+{rekomendasi}</span>
                            <div className="text-[9px] text-red-400">Q = (SMA+SS)-S</div>
                        </div>
                    ) : (
                        <div className="inline-flex flex-col items-center">
                            <span className="text-slate-400 text-lg font-semibold">0</span>
                            <div className="text-[9px] text-slate-400">Stok Cukup</div>
                        </div>
                    )}
                </td>

                {/* Aksi */}
                <td className="px-4 py-4 text-right">
                    <button
                        onClick={() => setIsOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
                    >
                        📊 Detail
                    </button>
                </td>
            </tr>

            {/* MODAL */}
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-200">
                        {/* Header */}
                        <div className="p-5 border-b border-slate-100 flex justify-between items-start bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                            <div>
                                <h3 className="text-xl font-bold">{barang.nama}</h3>
                                <p className="text-blue-100 text-sm mt-0.5">{barang.satuan}</p>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Summary Cards */}
                        <div className="grid grid-cols-4 gap-3 p-4 bg-slate-50 border-b border-slate-100">
                            <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-slate-100">
                                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Stok</p>
                                <p className="text-xl font-bold text-slate-800">{stok}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-slate-100">
                                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Kebutuhan</p>
                                <p className="text-xl font-bold text-blue-600">{Math.round(totalPenjualan)}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-slate-100">
                                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Status</p>
                                <p className={`text-sm font-bold ${status === 'AMAN' ? 'text-emerald-600' : 'text-red-600'}`}>
                                    {status === 'AMAN' ? '✓ Aman' : '⚠ Kurang'}
                                </p>
                            </div>
                            <div className="bg-white rounded-lg p-3 text-center shadow-sm border border-slate-100">
                                <p className="text-[10px] text-slate-400 uppercase tracking-wide">Beli</p>
                                <p className={`text-xl font-bold ${rekomendasi > 0 ? 'text-red-600' : 'text-slate-300'}`}>
                                    {rekomendasi > 0 ? `+${rekomendasi}` : '—'}
                                </p>
                            </div>
                        </div>

                        {/* Content Scrollable - ALL CONTENT HERE */}
                        <div className="p-5 overflow-y-auto space-y-6 flex-1">

                            {/* Penjelasan Teknis */}
                            <div className="px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg">
                                <p className="text-sm text-amber-800">
                                    <span className="font-semibold">💡 Ringkasan:</span> {penjelasan}
                                </p>
                            </div>

                            {/* INSIGHT UNTUK KEPUTUSAN */}
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-5 border border-slate-200">
                                <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                                    📋 Insight Pengambilan Keputusan
                                </h4>

                                <div className="space-y-4 text-sm">
                                    {/* Fakta Kunci */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-white rounded-lg p-3 border border-slate-200">
                                            <p className="text-slate-500 text-xs mb-1">Periode Analisis</p>
                                            <p className="font-bold text-slate-800">{mingguBerjalanLabel}</p>
                                        </div>
                                        <div className="bg-white rounded-lg p-3 border border-slate-200">
                                            <p className="text-slate-500 text-xs mb-1">Rata-rata Penjualan</p>
                                            <p className="font-bold text-blue-600">{Math.round(totalPenjualan)} unit/minggu</p>
                                        </div>
                                        <div className="bg-white rounded-lg p-3 border border-slate-200">
                                            <p className="text-slate-500 text-xs mb-1">Stok Tersedia</p>
                                            <p className="font-bold text-slate-800">{stok} unit</p>
                                        </div>
                                        <div className="bg-white rounded-lg p-3 border border-slate-200">
                                            <p className="text-slate-500 text-xs mb-1">Total Kebutuhan</p>
                                            <p className="font-bold text-slate-800">{Math.ceil(totalPenjualan) + safetyStock} unit</p>
                                            <p className="text-[10px] text-slate-400">(Rata-rata + Stok Pengaman)</p>
                                        </div>
                                    </div>

                                    {/* Kesimpulan & Aksi */}
                                    <div className={`rounded-xl p-4 ${status === 'AMAN' ? 'bg-emerald-50 border-2 border-emerald-200' : 'bg-red-50 border-2 border-red-200'}`}>
                                        {status === 'AMAN' ? (
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl">✅</span>
                                                    <p className="font-bold text-emerald-800 text-lg">Stok Anda Mencukupi</p>
                                                </div>
                                                <p className="text-emerald-700">
                                                    Dengan stok {stok} unit, Anda masih memiliki cadangan yang cukup untuk
                                                    memenuhi permintaan rata-rata {Math.round(totalPenjualan)} unit per minggu.
                                                </p>
                                                <div className="bg-emerald-100 rounded-lg p-3 mt-2">
                                                    <p className="font-semibold text-emerald-800">
                                                        👍 Tidak perlu melakukan pembelian saat ini.
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl">⚠️</span>
                                                    <p className="font-bold text-red-800 text-lg">Stok Anda Kurang</p>
                                                </div>
                                                <p className="text-red-700">
                                                    Stok saat ini ({stok} unit) tidak cukup untuk memenuhi kebutuhan
                                                    ({Math.ceil(totalPenjualan) + safetyStock} unit termasuk cadangan pengaman).
                                                </p>
                                                <div className="bg-red-100 rounded-lg p-3 mt-2">
                                                    <p className="font-semibold text-red-800 text-lg">
                                                        🛒 Segera lakukan pembelian <u className="text-xl">{rekomendasi} unit</u>
                                                    </p>
                                                    <p className="text-red-600 text-xs mt-1">
                                                        Agar stok mencukupi untuk periode mendatang dan tetap ada cadangan pengaman.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Section 1: Chart */}
                            <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
                                <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                                    <span className="bg-indigo-100 text-indigo-700 p-1 rounded">📊</span> Tren Penjualan & Prediksi
                                </h4>
                                <div className="h-64">
                                    {chartData.length > 1 ? (
                                        <SalesChart data={chartData} smaPrediction={totalPenjualan} />
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-slate-400 text-sm italic border-2 border-dashed rounded-lg border-slate-100">
                                            Data belum cukup untuk grafik
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Section 2: History & Management */}
                            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
                                <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                                    <span className="bg-emerald-100 text-emerald-700 p-1 rounded">📝</span> Riwayat Transaksi (Per Minggu)
                                </h4>
                                <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
                                    <SalesHistory data={dailySales} />
                                </div>
                            </div>

                        </div>
                    </div>
                    {/* Backdrop click to close */}
                    <div className="absolute inset-0 -z-10" onClick={() => setIsOpen(false)} />
                </div>
            )}
        </>
    )
}
