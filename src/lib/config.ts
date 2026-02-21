import { defineChain } from 'viem'
import { http, createConfig } from 'wagmi'
import { injected, walletConnect } from 'wagmi/connectors'

// Monad Testnet Chain Definition
export const monadTestnet = defineChain({
  id: 10143,
  name: 'Monad Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'Monad',
    symbol: 'MON',
  },
  rpcUrls: {
    default: {
      http: ['https://testnet-rpc.monad.xyz'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Monad Explorer',
      url: 'https://testnet.monadexplorer.com',
    },
  },
  testnet: true,
})

// Wagmi Config
export const wagmiConfig = createConfig({
  chains: [monadTestnet],
  connectors: [
    injected(),
    walletConnect({
      projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID || 'demo',
    }),
  ],
  transports: {
    [monadTestnet.id]: http(),
  },
})

// Token addresses on Monad Testnet
export const TOKENS = {
  USDC: {
    address: '0x0000000000000000000000000000000000000000' as `0x${string}`, // Placeholder - deploy your own
    decimals: 6,
    symbol: 'USDC',
  },
  MON: {
    address: 'native' as const,
    decimals: 18,
    symbol: 'MON',
  },
} as const

// MonadPay Contract (deploy this)
export const MONADPAY_CONTRACT = '0x0000000000000000000000000000000000000000' as `0x${string}`
