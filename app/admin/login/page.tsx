'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, KeyRound, Loader2, ArrowRight } from 'lucide-react'

export default function AdminLoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (response.ok) {
        router.push('/admin')
        router.refresh()
      } else {
        const data = await response.json()
        setError(data.error || 'Authentication failed')
      }
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0c10] flex items-center justify-center p-4">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#45f3ff]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#1f2833]/30 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-[#1f2833] border border-[#45f3ff]/20 rounded-2xl p-8 shadow-2xl relative backdrop-blur-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-[#45f3ff]/10 text-[#45f3ff] mb-4">
            <Shield className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Admin Gate</h1>
          <p className="text-sm text-gray-400 mt-2">Enter your administration password to proceed</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#45f3ff] mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <KeyRound className="w-5 h-5" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-4 py-3 bg-[#121824] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#45f3ff] focus:border-transparent transition-all placeholder-gray-600"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-950/30 border border-rose-500/20 text-rose-300 text-sm rounded-lg text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#45f3ff] hover:bg-[#39d0db] disabled:opacity-50 text-black font-semibold rounded-lg flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-[#45f3ff]/20"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Access Dashboard
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
