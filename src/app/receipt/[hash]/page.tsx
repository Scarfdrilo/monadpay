'use client'

import { use } from 'react'
import { useTransaction } from 'wagmi'
import { formatEther } from 'viem'
import { shortenAddress } from '@/lib/utils'
import { monadTestnet } from '@/lib/config'

type PageProps = {
  params: Promise<{ hash: string }>
}

export default function ReceiptPage({ params: paramsPromise }: PageProps) {
  const { hash } = use(paramsPromise)
  
  const { data: tx, isLoading, isError } = useTransaction({
    hash: hash as `0x${string}`,
    chainId: monadTestnet.id,
  })

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  if (isError || !tx) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-xl font-bold mb-2">Transaction Not Found</h1>
          <p className="text-zinc-400">This transaction may still be processing or doesn&apos;t exist.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 safe-area-bottom">
      <div className="animate-fade-in text-center max-w-sm w-full">
        {/* Header */}
        <div className="mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
            <span className="text-4xl">✓</span>
          </div>
          <h1 className="text-2xl font-bold mb-2">Payment Receipt</h1>
          <p className="text-zinc-400">Transaction confirmed on Monad</p>
        </div>

        {/* Receipt Details */}
        <div className="card text-left mb-6">
          <div className="space-y-4">
            {tx.value && tx.value > 0n && (
              <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
                <span className="text-zinc-400">Amount</span>
                <span className="text-xl font-bold">
                  {parseFloat(formatEther(tx.value)).toFixed(6)} MON
                </span>
              </div>
            )}
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">From</span>
                <span className="font-mono">{shortenAddress(tx.from)}</span>
              </div>
              {tx.to && (
                <div className="flex justify-between">
                  <span className="text-zinc-400">To</span>
                  <span className="font-mono">{shortenAddress(tx.to)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-zinc-400">Network</span>
                <span>Monad Testnet</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Block</span>
                <span className="font-mono">{tx.blockNumber?.toString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Tx Hash</span>
                <a
                  href={`https://testnet.monadexplorer.com/tx/${hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-400 hover:text-violet-300 font-mono"
                >
                  {shortenAddress(hash)}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <a
            href={`https://testnet.monadexplorer.com/tx/${hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary flex-1"
          >
            View on Explorer
          </a>
          <a href="/" className="btn-primary flex-1">
            New Payment
          </a>
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <span className="text-sm">⚡</span>
          </div>
          <span className="font-bold">MonadPay</span>
        </div>
      </div>
    </main>
  )
}
