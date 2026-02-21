'use client'

import { useState, useEffect, use } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useSendTransaction, useBalance } from 'wagmi'
import { parseEther, formatEther } from 'viem'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { decodePaymentLink, shortenAddress, formatAmount, type PaymentParams } from '@/lib/utils'
import { monadTestnet, TOKENS } from '@/lib/config'
import { ERC20_ABI } from '@/lib/abi'

type PageProps = {
  params: Promise<{ params: string }>
}

export default function PayPage({ params: paramsPromise }: PageProps) {
  const resolvedParams = use(paramsPromise)
  const [payment, setPayment] = useState<PaymentParams | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'paying' | 'success' | 'error'>('loading')
  const [txHash, setTxHash] = useState<string | null>(null)

  const { address, isConnected, chain } = useAccount()
  const { data: balance } = useBalance({
    address,
    chainId: monadTestnet.id,
  })

  // For native token (MON) transfers
  const { sendTransaction, data: nativeTxHash, isPending: isNativePending } = useSendTransaction()
  
  // For ERC20 transfers
  const { writeContract, data: erc20TxHash, isPending: isErc20Pending } = useWriteContract()

  // Wait for transaction
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash as `0x${string}` | undefined,
  })

  // Decode payment params
  useEffect(() => {
    const decoded = decodePaymentLink(resolvedParams.params)
    if (decoded) {
      setPayment(decoded)
      setStatus('ready')
    } else {
      setStatus('error')
    }
  }, [resolvedParams.params])

  // Track transaction hash
  useEffect(() => {
    if (nativeTxHash) setTxHash(nativeTxHash)
    if (erc20TxHash) setTxHash(erc20TxHash)
  }, [nativeTxHash, erc20TxHash])

  // Update status on confirmation
  useEffect(() => {
    if (isConfirmed) {
      setStatus('success')
    }
  }, [isConfirmed])

  const handlePay = async () => {
    if (!payment || !address) return
    
    setStatus('paying')
    
    try {
      if (payment.token === 'MON') {
        // Native token transfer
        sendTransaction({
          to: payment.to as `0x${string}`,
          value: parseEther(payment.amount),
        })
      } else {
        // ERC20 transfer
        const tokenConfig = TOKENS[payment.token as keyof typeof TOKENS]
        if (tokenConfig && tokenConfig.address !== 'native') {
          writeContract({
            address: tokenConfig.address,
            abi: ERC20_ABI,
            functionName: 'transfer',
            args: [
              payment.to as `0x${string}`,
              BigInt(parseFloat(payment.amount) * 10 ** tokenConfig.decimals),
            ],
          })
        }
      }
    } catch (err) {
      console.error('Payment failed:', err)
      setStatus('error')
    }
  }

  const handleShare = async () => {
    if (!txHash) return
    
    const receiptUrl = `${window.location.origin}/receipt/${txHash}`
    
    if (navigator.share) {
      await navigator.share({
        title: 'Payment Receipt',
        text: `Payment of ${payment?.amount} ${payment?.token} completed!`,
        url: receiptUrl,
      })
    } else {
      await navigator.clipboard.writeText(receiptUrl)
    }
  }

  // Error state
  if (status === 'error' && !payment) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-xl font-bold mb-2">Invalid Payment Link</h1>
          <p className="text-zinc-400">This link appears to be broken or expired.</p>
        </div>
      </main>
    )
  }

  // Loading state
  if (status === 'loading' || !payment) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </main>
    )
  }

  // Success state
  if (status === 'success') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 safe-area-bottom">
        <div className="animate-fade-in text-center max-w-sm">
          {/* Success Icon */}
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse-glow">
            <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path className="check-animation" strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
          <p className="text-zinc-400 mb-8">Your payment has been confirmed on Monad</p>

          {/* Receipt Card */}
          <div className="card text-left mb-6">
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-zinc-800">
              <span className="text-zinc-400">Amount</span>
              <span className="text-xl font-bold">{formatAmount(payment.amount, payment.token)}</span>
            </div>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">To</span>
                <span className="font-mono">{shortenAddress(payment.to)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Label</span>
                <span>{payment.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Network</span>
                <span>Monad Testnet</span>
              </div>
              {txHash && (
                <div className="flex justify-between">
                  <span className="text-zinc-400">Tx Hash</span>
                  <a
                    href={`https://testnet.monadexplorer.com/tx/${txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-violet-400 hover:text-violet-300 font-mono"
                  >
                    {shortenAddress(txHash)}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={handleShare} className="btn-primary flex-1">
              📤 Share Receipt
            </button>
            <a href="/" className="btn-secondary">
              Done
            </a>
          </div>
        </div>
      </main>
    )
  }

  // Main pay screen
  return (
    <main className="min-h-screen flex flex-col safe-area-bottom">
      {/* Header */}
      <header className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <span className="text-xl">⚡</span>
          </div>
          <span className="text-xl font-bold">MonadPay</span>
        </div>
      </header>

      {/* Payment Details */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="animate-fade-in text-center max-w-sm w-full">
          {/* Amount Display */}
          <div className="mb-8">
            <p className="text-zinc-400 mb-2">Pay</p>
            <p className="text-5xl font-bold mb-2">
              {payment.amount} <span className="text-violet-400">{payment.token}</span>
            </p>
            <p className="text-zinc-500">{payment.label}</p>
          </div>

          {/* Recipient */}
          <div className="card mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">
                <span className="text-lg">👤</span>
              </div>
              <div className="text-left">
                <p className="text-xs text-zinc-500">Paying to</p>
                <p className="font-mono text-sm">{shortenAddress(payment.to)}</p>
              </div>
            </div>
          </div>

          {/* Connect/Pay Button */}
          {!isConnected ? (
            <div className="space-y-4">
              <ConnectButton.Custom>
                {({ openConnectModal }) => (
                  <button onClick={openConnectModal} className="btn-primary w-full">
                    Connect Wallet
                  </button>
                )}
              </ConnectButton.Custom>
              <p className="text-xs text-zinc-500">
                Connect your wallet to complete this payment
              </p>
            </div>
          ) : chain?.id !== monadTestnet.id ? (
            <div className="space-y-4">
              <div className="card bg-yellow-500/10 border-yellow-500/20">
                <p className="text-yellow-400 text-sm">
                  Please switch to Monad Testnet
                </p>
              </div>
              <ConnectButton />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Balance display */}
              {balance && (
                <p className="text-sm text-zinc-500">
                  Balance: {parseFloat(formatEther(balance.value)).toFixed(4)} MON
                </p>
              )}
              
              <button
                onClick={handlePay}
                disabled={isNativePending || isErc20Pending || isConfirming}
                className="btn-primary w-full animate-pulse-glow"
              >
                {isNativePending || isErc20Pending ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Confirm in Wallet...
                  </span>
                ) : isConfirming ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Confirming...
                  </span>
                ) : (
                  <span>⚡ Pay {formatAmount(payment.amount, payment.token)}</span>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                Connected: {shortenAddress(address || '')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="p-6 text-center">
        <p className="text-xs text-zinc-600">
          Powered by Monad Testnet • Fast & Cheap
        </p>
      </footer>
    </main>
  )
}
