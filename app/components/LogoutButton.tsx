'use client'

import { signOut } from "next-auth/react"

export default function LogoutButton() {
    return (
        <button
            onClick={() => signOut()}
            className="text-xs font-bold text-red-100 bg-red-800/20 hover:bg-red-800/40 px-3 py-1.5 rounded transition-colors border border-red-800/30"
        >
            Logout
        </button>
    )
}
