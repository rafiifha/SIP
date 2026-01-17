// prisma/seed.ts
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  // 1. Buat Akun Admin (Password: admin123)
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const user = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
    },
  })
  console.log('✅ User admin siap (User: admin, Pass: admin123)')

  // 2. Buat Barang Dummy
  const minyak = await prisma.barang.create({
    data: {
      nama: 'Minyak Goreng',
      stok: 20,
      satuan: 'Liter',
      penjualan: {
        create: [
             { jumlah: 150, tanggal: new Date('2023-10-01') },
             { jumlah: 160, tanggal: new Date('2023-11-01') },
             { jumlah: 145, tanggal: new Date('2023-12-01') },
        ]
      }
    }
  })
  console.log('✅ Data barang berhasil dibuat')
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect())