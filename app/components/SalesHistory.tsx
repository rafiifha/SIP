'use client'

import { deletePenjualan, updatePenjualan } from '../actions' // We will need to move actions or import correctly. Server actions can be imported in Client Components.

type Penjualan = {
    id: number
    tanggal: Date
    jumlah: number
}

// Accepts pre-aggregated data
type AggregatedData = {
    label: string
    total: number
    details: Penjualan[]
}

export default function SalesHistory({ data }: { data: AggregatedData[] }) {
    // No internal aggregation needed anymore

    const handleDelete = async (id: number) => {
        if (!confirm("Hapus transaksi ini?")) return;
        await deletePenjualan(id);
    }

    const handleEdit = async (id: number, currentJumlah: number) => {
        const newJumlah = prompt("Masukkan jumlah baru:", currentJumlah.toString());
        if (newJumlah && !isNaN(parseInt(newJumlah))) {
            await updatePenjualan(id, parseInt(newJumlah));
        }
    }

    return (
        <div>
            {data && data.length > 0 ? (
                <div className="space-y-2">
                    {/* Header */}
                    <div className="grid grid-cols-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-200 px-2">
                        <div className="col-span-1">Periode</div>
                        <div className="col-span-1 text-center">Total</div>
                        <div className="col-span-2 text-right">Aksi</div>
                    </div>

                    {data.map((item, i) => (
                        <div key={i} className="group">
                            {/* Summary Row */}
                            <div className="flex justify-between items-center py-2 px-2 hover:bg-slate-50 rounded transition-colors border-b border-slate-50">
                                <span className="font-mono text-xs font-bold text-slate-600">{item.label}</span>
                                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{item.total} Unit</span>
                            </div>

                            {/* Individual Transactions (Details) */}
                            <div className="pl-4 pr-2 py-1 space-y-1">
                                {item.details.map((d: any) => ( // Using any to bypass strict type check on date/string issues if any
                                    <div key={d.id} className="flex justify-between items-center text-xs text-slate-500 border-l-2 border-slate-200 pl-3 py-1">
                                        <span>
                                            ID:#{d.id} • {d.jumlah} unit
                                            <span className="text-[10px] opacity-70 ml-2">({new Date(d.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })})</span>
                                        </span>
                                        <div className="flex gap-2 opacity-100">
                                            <button
                                                onClick={() => handleEdit(d.id, d.jumlah)}
                                                className="text-blue-500 hover:text-blue-700 font-bold px-2 py-0.5 rounded border border-blue-100 hover:bg-blue-50 transition-colors"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(d.id)}
                                                className="text-red-500 hover:text-red-700 font-bold px-2 py-0.5 rounded border border-red-100 hover:bg-red-50 transition-colors"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-8 text-slate-400 italic text-sm bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    Belum ada data penjualan
                </div>
            )}
        </div>
    )
}
