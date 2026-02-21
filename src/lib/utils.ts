import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Payment Link Types
export interface PaymentParams {
  to: string // recipient address
  token: string // token symbol (MON, USDC)
  amount: string // human-readable amount
  label: string // payment description
}

// Encode payment params to URL-safe base64 (browser compatible)
export function encodePaymentLink(params: PaymentParams): string {
  const json = JSON.stringify(params)
  // Use btoa and make it URL-safe
  const base64 = btoa(unescape(encodeURIComponent(json)))
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

// Decode payment params from URL
export function decodePaymentLink(encoded: string): PaymentParams | null {
  try {
    // Restore base64 from URL-safe format
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    // Add padding if needed
    while (base64.length % 4) base64 += '='
    const json = decodeURIComponent(escape(atob(base64)))
    const parsed = JSON.parse(json)
    
    // Validate required fields
    if (!parsed.to || !parsed.token || !parsed.amount || !parsed.label) {
      return null
    }
    
    return {
      to: parsed.to,
      token: parsed.token,
      amount: parsed.amount,
      label: parsed.label,
    }
  } catch {
    return null
  }
}

// Generate full payment URL
export function generatePaymentUrl(baseUrl: string, params: PaymentParams): string {
  const encoded = encodePaymentLink(params)
  return `${baseUrl}/pay/${encoded}`
}

// Format address for display
export function shortenAddress(address: string): string {
  if (!address) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

// Format amount with token symbol
export function formatAmount(amount: string, symbol: string): string {
  const num = parseFloat(amount)
  if (isNaN(num)) return `0 ${symbol}`
  return `${num.toLocaleString('en-US', { maximumFractionDigits: 6 })} ${symbol}`
}

// Parse amount to BigInt with decimals
export function parseTokenAmount(amount: string, decimals: number): bigint {
  const [whole, fraction = ''] = amount.split('.')
  const paddedFraction = fraction.padEnd(decimals, '0').slice(0, decimals)
  return BigInt(whole + paddedFraction)
}

// Format BigInt to human-readable
export function formatTokenAmount(amount: bigint, decimals: number): string {
  const str = amount.toString().padStart(decimals + 1, '0')
  const whole = str.slice(0, -decimals) || '0'
  const fraction = str.slice(-decimals).replace(/0+$/, '')
  return fraction ? `${whole}.${fraction}` : whole
}
