// app/login/page.tsx
'use client'
import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    const res = await signIn('credentials', {
      username, password, redirect: false
    })

    if (res?.error) {
      setError("Username atau Password Salah!")
    } else {
      router.push('/') // Redirect ke dashboard jika sukses
      router.refresh()
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="p-8 bg-white shadow-lg rounded-lg w-96">
        <h1 className="text-2xl font-bold mb-6 text-center text-blue-600">Login Toko Berkah</h1>
        
        {error && <div className="bg-red-100 text-red-600 p-2 mb-4 text-sm rounded">{error}</div>}

        <label className="block text-sm font-medium mb-1">Username</label>
        <input 
          type="text" 
          className="w-full p-2 border mb-4 rounded focus:ring-2 focus:ring-blue-500 outline-none"
          value={username} onChange={e => setUsername(e.target.value)}
        />
        
        <label className="block text-sm font-medium mb-1">Password</label>
        <input 
          type="password" 
          className="w-full p-2 border mb-6 rounded focus:ring-2 focus:ring-blue-500 outline-none"
          value={password} onChange={e => setPassword(e.target.value)}
        />
        
        <button className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 transition">
          Masuk Sistem
        </button>
      </form>
    </div>
  )
}