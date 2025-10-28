# Required Solana Packages

The following npm packages need to be installed for Solana functionality:

```bash
npm install @solana/web3.js@^1.87.0
npm install @coral-xyz/anchor@^0.29.0
npm install @solana/wallet-adapter-base@^0.9.23
npm install @solana/wallet-adapter-react@^0.15.35
npm install @solana/wallet-adapter-react-ui@^0.9.34
npm install @solana/wallet-adapter-wallets@^0.19.32
npm install bs58@^5.0.0
```

## Package Purposes

- `@solana/web3.js` - Core Solana blockchain interactions
- `@coral-xyz/anchor` - Anchor framework client for program calls
- `@solana/wallet-adapter-*` - Wallet connection UI and React hooks
- `bs58` - Base58 encoding/decoding for Solana addresses

## Installation

Run in the project root:
```bash
npm install
```

Or install individually as needed.
