// app/actions.ts
'use server'

import { PrismaClient } from '@prisma/client'
import { revalidatePath } from 'next/cache'

const prisma = new PrismaClient()

// Fungsi: Tambah Data Penjualan Baru
export async function tambahPenjualan(formData: FormData) {
  const barangId = parseInt(formData.get('barangId') as string)
  const jumlah = parseInt(formData.get('jumlah') as string)
  const tanggalInput = formData.get('tanggal') as string

  if (!barangId || !jumlah) return; // Validasi sederhana

  await prisma.penjualan.create({
    data: {
      barangId,
      jumlah,
      tanggal: tanggalInput ? new Date(tanggalInput) : new Date(),
    },
  })

  // Refresh halaman agar data baru langsung muncul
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