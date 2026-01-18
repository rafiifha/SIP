// app/actions.ts
'use server'

import { PrismaClient } from '@prisma/client'
import { revalidatePath } from 'next/cache'

const prisma = new PrismaClient()

// Fungsi: Tambah Data Penjualan Baru
export async function tambahPenjualan(formData: FormData) {
  const barangId = parseInt(formData.get('barangId') as string)
  const jumlah = parseInt(formData.get('jumlah') as string)

  // Ambil Bulan (0-11) dan Minggu (1-5)
  const bulan = parseInt(formData.get('bulan') as string)
  const minggu = parseInt(formData.get('minggu') as string)

  if (!barangId || !jumlah) return;

  // Tentukan Tanggal Representatif berdasarkan Minggu
  // Minggu 1: Tgl 1
  // Minggu 2: Tgl 8
  // Minggu 3: Tgl 15
  // Minggu 4: Tgl 22
  // Minggu 5/Akhir: Tgl 29
  let tgl = 1;
  if (minggu === 2) tgl = 8;
  if (minggu === 3) tgl = 15;
  if (minggu === 4) tgl = 22;
  if (minggu === 5) tgl = 29;

  const tahun = new Date().getFullYear(); // Gunakan tahun saat ini
  const tanggalFix = new Date(Date.UTC(tahun, bulan, tgl)); // Gunakan UTC agar aman

  await prisma.penjualan.create({
    data: {
      barangId,
      jumlah,
      tanggal: tanggalFix,
    },
  })

  revalidatePath('/')
}

// Fungsi: Update Stok Barang di Gudang
export async function updateStok(formData: FormData) {
  const barangId = parseInt(formData.get('barangId') as string)
  const stokBaru = parseInt(formData.get('stok') as string)

  if (!barangId) return;

  await prisma.barang.update({
    where: { id: barangId },
    data: { stok: stokBaru }
  })

  revalidatePath('/')
}

// Fungsi: Tambah Barang Baru
export async function tambahBarang(formData: FormData) {
  const nama = formData.get('nama') as string
  const stok = parseInt(formData.get('stok') as string)
  const satuan = formData.get('satuan') as string

  if (!nama || !satuan) return;

  await prisma.barang.create({
    data: {
      nama,
      stok: stok || 0,
      satuan
    }
  })

  revalidatePath('/')
}

// Fungsi: Hapus Data Penjualan
export async function deletePenjualan(id: number) {
  if (!id) return;
  await prisma.penjualan.delete({ where: { id } });
  revalidatePath('/');
}

// Fungsi: Update Data Penjualan
export async function updatePenjualan(id: number, jumlah: number) {
  if (!id || !jumlah) return;
  await prisma.penjualan.update({
    where: { id },
    data: { jumlah }
  });
  revalidatePath('/');
}