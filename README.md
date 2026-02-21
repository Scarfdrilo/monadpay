# ⚡ MonadPay

**Pay with a link. Powered by Monad.**

MonadPay is a minimal viable product (MVP) demonstrating how a simple URL can represent and trigger on-chain payments on Monad blockchain.

## Features

- 🔗 **Payment Links** - Generate shareable URLs with embedded payment data
- 📱 **Mobile-First** - Optimized pay page for iPhone and mobile wallets
- ⚡ **Instant Confirmation** - Leverages Monad's high throughput for near-instant payments
- 🧾 **On-Chain Receipts** - Transaction events serve as payment receipts
- 🎨 **QR Codes** - Perfect for in-person payments at restaurants, events, etc.

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Web3**: wagmi, viem, RainbowKit
- **Blockchain**: Monad Testnet
- **Contract**: Solidity (ERC20 + Native payments)

## Getting Started

```bash
# Install dependencies
bun install

# Run development server
bun dev
```

## Payment Link Format

Payment links encode the following parameters:

```typescript
{
  to: string      // Recipient address
  token: string   // Token symbol (MON, USDC)
  amount: string  // Human-readable amount
  label: string   // Payment description
}
```

Example: `/pay/eyJ0byI6IjB4Li4uIiwidG9rZW4iOiJNT04iLCJhbW91bnQiOiIxLjAiLCJsYWJlbCI6IkNvZmZlZSJ9`

## Smart Contract

Deploy `contracts/MonadPay.sol` to Monad Testnet:

```bash
# Using Foundry
forge create --rpc-url https://testnet-rpc.monad.xyz \
  --private-key $PRIVATE_KEY \
  contracts/MonadPay.sol:MonadPay
```

## User Flow

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Generate   │───▶│     Scan     │───▶│     Pay      │
│    Link      │    │   QR/Link    │    │   On-Chain   │
└──────────────┘    └──────────────┘    └──────────────┘
                                               │
                                               ▼
                                        ┌──────────────┐
                                        │   Receipt    │
                                        │   (Event)    │
                                        └──────────────┘
```

## Why Monad?

- **High Throughput**: Many users can pay simultaneously
- **Low Cost**: Micropayments are economically viable
- **Fast Finality**: Payments feel instant

## License

MIT
