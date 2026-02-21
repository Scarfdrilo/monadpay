'use client'

import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { generatePaymentUrl, type PaymentParams } from '@/lib/utils'
import { TOKENS } from '@/lib/config'

export default function Home() {
  const [params, setParams] = useState<PaymentParams>({
    to: '',
    token: 'MON',
    amount: '',
    label: '',
  })
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleGenerate = () => {
    if (!params.to || !params.amount || !params.label) return
    
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
    const url = generatePaymentUrl(baseUrl, params)
    setGeneratedUrl(url)
  }

  const handleCopy = async () => {
    if (!generatedUrl) return
    
    try {
      // Try modern Clipboard API first
      await navigator.clipboard.writeText(generatedUrl)
    } catch {
      // Fallback for iframes/restricted contexts
      const textArea = document.createElement('textarea')
      textArea.value = generatedUrl
      textArea.style.position = 'fixed'
      textArea.style.left = '-9999px'
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
    }
    
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isValid = params.to && params.amount && params.label

  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="p-6 flex items-center justify-between border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <span className="text-xl">⚡</span>
          </div>
          <span className="text-xl font-bold">MonadPay</span>
        </div>
        <span className="text-sm text-zinc-500">Testnet</span>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-6 max-w-lg mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-2">Create Payment Link</h1>
          <p className="text-zinc-400">Generate a link to receive crypto payments</p>
        </div>

        {!generatedUrl ? (
          <div className="space-y-4 animate-fade-in">
            {/* Recipient Address */}
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">
                Recipient Address
              </label>
              <input
                type="text"
                placeholder="0x..."
                className="input font-mono text-sm"
                value={params.to}
                onChange={(e) => setParams({ ...params, to: e.target.value })}
              />
            </div>

            {/* Token Select */}
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">
                Token
              </label>
              <div className="flex gap-2">
                {Object.keys(TOKENS).map((token) => (
                  <button
                    key={token}
                    onClick={() => setParams({ ...params, token })}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                      params.token === token
                        ? 'bg-violet-600 text-white'
                        : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                    }`}
                  >
                    {token}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">
                Amount
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="0.00"
                  step="any"
                  className="input pr-16 text-lg"
                  value={params.amount}
                  onChange={(e) => setParams({ ...params, amount: e.target.value })}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 font-medium">
                  {params.token}
                </span>
              </div>
            </div>

            {/* Label */}
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">
                Payment Label
              </label>
              <input
                type="text"
                placeholder="Coffee, Dinner, Invoice #123..."
                className="input"
                value={params.label}
                onChange={(e) => setParams({ ...params, label: e.target.value })}
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={!isValid}
              className="btn-primary w-full mt-6 flex items-center justify-center gap-2"
            >
              <span>⚡</span>
              Generate Payment Link
            </button>
          </div>
        ) : (
          <div className="animate-fade-in">
            {/* QR Code */}
            <div className="card flex flex-col items-center mb-6">
              <div className="bg-white p-4 rounded-2xl mb-4">
                <QRCodeSVG
                  value={generatedUrl}
                  size={200}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <p className="text-sm text-zinc-400 text-center">
                Scan to pay <span className="text-white font-semibold">{params.amount} {params.token}</span>
              </p>
              <p className="text-xs text-zinc-500 mt-1">{params.label}</p>
            </div>

            {/* URL Display */}
            <div className="card mb-4">
              <p className="text-xs text-zinc-500 mb-2">Payment Link</p>
              <p className="text-sm text-zinc-300 break-all font-mono">
                {generatedUrl}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button onClick={handleCopy} className="btn-primary flex-1">
                {copied ? '✓ Copied!' : '📋 Copy Link'}
              </button>
              <button
                onClick={() => setGeneratedUrl(null)}
                className="btn-secondary"
              >
                New
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="p-6 text-center text-sm text-zinc-600 border-t border-zinc-800">
        Powered by Monad Testnet
      </footer>
    </main>
  )
}
