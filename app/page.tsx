// app/page.tsx
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { PrismaClient } from "@prisma/client"
import { tambahPenjualan, updateStok, tambahBarang } from "./actions"
import LogoutButton from "./components/LogoutButton"
import ProductRow from "./components/ProductRow"

const prisma = new PrismaClient()

// --- Rumus SMA ---
function hitungSMA(dataPenjualan: number[], periode: number) {
    if (dataPenjualan.length === 0) return 0;
    const dataTerakhir = dataPenjualan.slice(-periode); // Ambil n data terakhir
    const total = dataTerakhir.reduce((acc, val) => acc + val, 0);
    return total / dataTerakhir.length;
}

// Helper: Group Sales by Day
function aggregateSalesByDay(penjualan: { tanggal: Date, jumlah: number }[]) {
    const dailyMap = new Map<string, number>();

    penjualan.forEach(p => {
        const d = new Date(p.tanggal);
        const key = d.toISOString().split('T')[0]; // Format YYYY-MM-DD
        dailyMap.set(key, (dailyMap.get(key) || 0) + p.jumlah);
    });

    // Convert map to array sorted by date keys
    return Array.from(dailyMap.entries())
        .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
        .map(entry => {
            const dateParts = entry[0].split('-'); // YYYY-MM-DD
            const label = `${dateParts[2]}/${dateParts[1]}`; // DD/MM (Hari/Bulan)
            return { date: new Date(entry[0]), label, total: entry[1] };
        });
}

// Helper: Group Sales by Fixed Weeks (1-7, 8-14, 15-21, 22-28, 29+)
function aggregateSalesByFixedWeek(penjualan: { tanggal: Date, jumlah: number }[]) {
    const weekMap = new Map<string, { total: number, label: string, date: Date, details: any[], weekNum: number }>();

    penjualan.forEach(p => {
        // Ensure we handle date as UTC to prevent server timezone shifts (Date inputs are usually YYYY-MM-DD stored as UTC midnight)
        const d = new Date(p.tanggal);
        const dateNum = d.getUTCDate();
        const monthIndex = d.getUTCMonth(); // 0-11
        const year = d.getUTCFullYear();

        // Manual Month Names for Consistency
        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        const monthName = months[monthIndex];

        let weekNum = 0;
        let rangeLabel = "";

        if (dateNum <= 7) {
            weekNum = 1;
            rangeLabel = "1-7";
        } else if (dateNum <= 14) {
            weekNum = 2;
            rangeLabel = "8-14";
        } else if (dateNum <= 21) {
            weekNum = 3;
            rangeLabel = "15-21";
        } else if (dateNum <= 28) {
            weekNum = 4;
            rangeLabel = "22-28";
        } else {
            weekNum = 5;
            rangeLabel = "29-End";
        }

        // Key: YYYY-MM-Week
        const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${weekNum}`;
        const label = `Minggu ${weekNum} ${monthName} ${year} (${rangeLabel})`;

        const current = weekMap.get(key) || { total: 0, label, date: d, details: [], weekNum };
        current.total += p.jumlah;
        current.details.push(p);

        weekMap.set(key, current);
    });

    // Sort by Key (Chronological)
    return Array.from(weekMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(entry => ({
            label: entry[1].label,
            total: entry[1].total,
            date: entry[1].date,
            details: entry[1].details,
            weekNum: entry[1].weekNum
        }));
}

export default async function Dashboard() {
    // 1. Cek Apakah User Sudah Login?
    const session = await getServerSession(authOptions)
    if (!session) redirect('/login')

    // 2. Ambil Data dari Neon
    const barangList = await prisma.barang.findMany({
        include: { penjualan: { orderBy: { tanggal: 'asc' } } }
    })

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* Navbar Premium */}
            <nav className="bg-gradient-to-r from-blue-800 to-blue-600 text-white shadow-lg sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="bg-white p-2 rounded-full text-blue-700 font-bold shadow-sm">TB</div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">Toko Berkah</h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium">{session.user?.name}</span>
                        <LogoutButton />
                    </div>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto px-4 py-6">

                {/* Header Section - Simplified */}
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-slate-800">Dashboard Pengadaan</h2>
                    <p className="text-slate-500 text-sm">Sistem pendukung keputusan pembelian (SMA)</p>
                </div>

                {/* CONTROL PANEL - 2 Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

                    {/* Card: Input Penjualan */}
                    <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
                        <div className="bg-emerald-600 px-4 py-2 text-white">
                            <h3 className="font-semibold text-sm">📝 Input Penjualan</h3>
                        </div>
                        <form action={tambahPenjualan} className="p-4 space-y-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Barang</label>
                                <select name="barangId" className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white" required>
                                    {barangList.length === 0 && <option value="" disabled>Belum ada barang</option>}
                                    {barangList.map(b => (
                                        <option key={b.id} value={b.id}>{b.nama}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal</label>
                                    <input type="date" name="tanggal" className="w-full border border-slate-300 rounded px-3 py-2 text-sm" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Jumlah</label>
                                    <input type="number" name="jumlah" className="w-full border border-slate-300 rounded px-3 py-2 text-sm" placeholder="0" required />
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 rounded text-sm cursor-pointer">
                                Simpan Penjualan
                            </button>
                        </form>
                    </div>

                    {/* Card: Tambah Barang */}
                    <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
                        <div className="bg-indigo-600 px-4 py-2 text-white">
                            <h3 className="font-semibold text-sm">➕ Tambah Barang Baru</h3>
                        </div>
                        <form action={tambahBarang} className="p-4 space-y-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Barang</label>
                                <input type="text" name="nama" className="w-full border border-slate-300 rounded px-3 py-2 text-sm" placeholder="Contoh: Gula Pasir" required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Stok Awal</label>
                                    <input type="number" name="stok" className="w-full border border-slate-300 rounded px-3 py-2 text-sm" placeholder="0" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Satuan</label>
                                    <input type="text" name="satuan" className="w-full border border-slate-300 rounded px-3 py-2 text-sm" placeholder="kg/pcs" required />
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded text-sm cursor-pointer">
                                Tambah Barang
                            </button>
                        </form>
                    </div>

                </div>

                {/* Quick Update Stok - Inline */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                    <form action={updateStok} className="flex flex-wrap items-end gap-3">
                        <div className="flex-1 min-w-[150px]">
                            <label className="block text-xs font-medium text-amber-800 mb-1">📦 Update Stok</label>
                            <select name="barangId" className="w-full border border-amber-300 rounded px-3 py-2 text-sm bg-white" required>
                                {barangList.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}
                            </select>
                        </div>
                        <div className="w-24">
                            <label className="block text-xs font-medium text-amber-800 mb-1">Qty</label>
                            <input type="number" name="stok" className="w-full border border-amber-300 rounded px-3 py-2 text-sm" placeholder="0" required />
                        </div>
                        <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white font-medium px-4 py-2 rounded text-sm cursor-pointer">
                            Update
                        </button>
                    </form>
                </div>

                {/* TABEL ANALISA */}
                <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                        <h3 className="text-lg font-bold text-slate-800">📊 Analisa & Keputusan Pembelian</h3>
                        <p className="text-sm text-slate-500 mt-0.5">Berdasarkan penjualan minggu berjalan</p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                                <tr className="text-slate-600 text-xs uppercase tracking-wider font-bold">
                                    <th className="px-5 py-4 text-left">Produk</th>
                                    <th className="px-4 py-4 text-center">Periode</th>
                                    <th className="px-4 py-4 text-center">Kebutuhan</th>
                                    <th className="px-4 py-4 text-center">Stok</th>
                                    <th className="px-4 py-4 text-center">Status</th>
                                    <th className="px-4 py-4 text-center">Rekomendasi</th>
                                    <th className="px-4 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {barangList.map((barang) => {
                                    const listMingguan = aggregateSalesByFixedWeek(barang.penjualan);

                                    // LOGIKA BARU: HANYA MINGGU BERJALAN
                                    const today = new Date();
                                    const year = today.getUTCFullYear();
                                    const monthIndex = today.getUTCMonth();
                                    const dateNum = today.getUTCDate();

                                    // 1. Tentukan Minggu Berjalan (Current Week)
                                    let currentWeekNum = 0;
                                    if (dateNum <= 7) currentWeekNum = 1;
                                    else if (dateNum <= 14) currentWeekNum = 2;
                                    else if (dateNum <= 21) currentWeekNum = 3;
                                    else if (dateNum <= 28) currentWeekNum = 4;
                                    else currentWeekNum = 5;

                                    // 2. Format Label Minggu Berjalan
                                    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
                                    const weekLabel = currentWeekNum === 5
                                        ? `Akhir Bulan (Tgl ${dateNum})`
                                        : `Minggu ${currentWeekNum} (${dateNum <= 7 ? '1-7' : dateNum <= 14 ? '8-14' : dateNum <= 21 ? '15-21' : '22-28'} ${months[monthIndex]})`;

                                    // 3. Ambil Data Minggu INI Saja
                                    const currentWeekKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${currentWeekNum}`;
                                    const activeWeekData = listMingguan.find(w => {
                                        const wDate = w.date;
                                        const wKey = `${wDate.getUTCFullYear()}-${String(wDate.getUTCMonth() + 1).padStart(2, '0')}-${w.weekNum}`;
                                        return wKey === currentWeekKey;
                                    });

                                    let totalPenjualan = 0;
                                    let penjelasLogika = "";

                                    if (currentWeekNum === 5) {
                                        penjelasLogika = "Tanggal 29-31 dianggap periode istirahat/parsial.";
                                    } else if (activeWeekData) {
                                        totalPenjualan = activeWeekData.total;
                                        penjelasLogika = `Total penjualan minggu ini: ${activeWeekData.total} unit.`;
                                    } else {
                                        penjelasLogika = `Belum ada data penjualan pada Minggu ${currentWeekNum}.`;
                                    }

                                    // Hitung Rekomendasi
                                    const kebutuhan = Math.ceil(totalPenjualan);
                                    const rekomendasiMath = kebutuhan - barang.stok;
                                    const rekomendasiPembelian = rekomendasiMath > 0 ? rekomendasiMath : 0;
                                    const statusStok = barang.stok < kebutuhan ? 'KURANG' : 'AMAN';

                                    // Final Penjelasan UI
                                    let penjelasan = "";
                                    if (currentWeekNum === 5) {
                                        penjelasan = penjelasLogika;
                                    } else if (statusStok === 'AMAN') {
                                        penjelasan = `Stok aman (${barang.stok} unit). ${penjelasLogika}`;
                                    } else {
                                        penjelasan = `Stok kurang! Butuh ${rekomendasiPembelian} unit lagi. ${penjelasLogika}`;
                                    }

                                    return (
                                        <ProductRow
                                            key={barang.id}
                                            barang={barang}
                                            mingguBerjalanLabel={weekLabel}
                                            totalPenjualan={totalPenjualan}
                                            stok={barang.stok}
                                            status={statusStok}
                                            rekomendasi={rekomendasiPembelian}
                                            penjelasan={penjelasan}
                                            dailySales={listMingguan}
                                        />
                                    )
                                })}
                                {barangList.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="p-12 text-center text-slate-400">
                                            <div className="mb-3 text-4xl">📭</div>
                                            <p className="text-lg font-medium mb-1">Belum ada data barang</p>
                                            <p className="text-sm">Tambahkan barang baru menggunakan form di atas</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    )
}