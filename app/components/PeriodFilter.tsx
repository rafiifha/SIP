'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function PeriodSelect() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const currentPeriod = Number(searchParams.get('period')) || 3

    function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
        const val = e.target.value
        // Force a hard navigation to ensure server re-renders
        window.location.href = `/?period=${val}`
    }

    return (
        <select
            value={currentPeriod}
            onChange={handleChange}
            className="bg-transparent font-bold text-blue-600 outline-none cursor-pointer"
        >
            <option value="1">1 Minggu</option>
            <option value="2">2 Minggu</option>
            <option value="3">3 Minggu</option>
            <option value="4">4 Minggu</option>
        </select>
    )
}

export default function PeriodFilter() {
    return (
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm text-sm">
            <span className="text-slate-500 font-medium">Periode SMA:</span>
            <Suspense fallback={<span className="text-slate-400">Loading...</span>}>
                <PeriodSelect />
            </Suspense>
        </div>
    )
}
