# EarnHub - X-to-Earn Ecosystem on Solana

A multi-module decentralized application built on Solana that enables users to earn crypto tokens for completing reviews, surveys, and tasks with reputation-weighted rewards and validator verification.

## 🎯 Project Overview

EarnHub is a full-stack Solana dApp featuring:

- **Anchor Smart Contract** (Rust) - On-chain quest/activity tracking with reputation system
- **React Frontend** - Modern UI with Solana wallet integration
- **SPL Token Rewards** - Real token distribution based on quality and reputation
- **Validator Network** - Quality verification and anti-Sybil protection
- **Admin Panel** - Quest management and system configuration

## 📁 Project Structure

```
├── programs/
│   └── x-to-earn/          # Anchor program (Rust smart contract)
│       ├── src/
│       │   └── lib.rs      # Main program code
│       ├── Cargo.toml
│       └── Xargo.toml
├── client/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom hooks including useXToEarn
│   │   ├── idl/           # Anchor IDL (generated)
│   │   ├── types/         # TypeScript types
│   │   └── lib/           # Utilities and config
│   └── index.html
├── Anchor.toml            # Anchor configuration
├── DEPLOYMENT.md          # Full deployment guide
└── SOLANA_PACKAGES.md     # Required npm packages

```

## 🏗️ Current Implementation Status

### ✅ Completed

1. **Landing Page Design**
   - Hero section with wallet connection
   - Earning modules showcase (Review, Survey, Task)
   - Reputation system explainer
   - Live activity feed
   - Tokenomics overview
   - Social proof and testimonials
   - Fully responsive design

2. **Anchor Smart Contract** (`programs/x-to-earn/src/lib.rs`)
   - User account initialization with PDA
   - Quest creation (admin function)
   - Activity submission
   - Validator verification with quality scoring
   - Reward claiming with SPL token transfer
   - Reputation system with multipliers (1.0x → 1.5x → 2.0x)
   - Quest toggle functionality

3. **Frontend Integration Layer**
   - `useXToEarn` hook with all program interactions
   - Solana configuration
   - IDL and types
   - Wallet adapter setup (code ready)

4. **Documentation**
   - Deployment guide
   - Required packages list
   - Environment configuration

### 🚧 Pending

5. **Package Installation** - Solana web3.js, Anchor client, wallet adapters
6. **Wallet Provider Setup** - Wrap app with Solana wallet context
7. **Admin Panel** - Quest creation interface
8. **Earning Modules** - Review/Survey/Task submission UIs
9. **User Dashboard** - Stats, activities, claims
10. **SPL Token Deployment** - Create and fund reward token on devnet
11. **Program Deployment** - Deploy to Solana devnet
12. **Testing** - End-to-end testing

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Rust & Cargo
- Solana CLI
- Anchor Framework 0.29.0

### 1. Install Dependencies

```bash
# Install npm packages
npm install

# Install Solana packages (see SOLANA_PACKAGES.md)
npm install @solana/web3.js @coral-xyz/anchor @solana/wallet-adapter-react @solana/wallet-adapter-react-ui @solana/wallet-adapter-wallets @solana/wallet-adapter-base bs58
```

### 2. Build Anchor Program

```bash
anchor build
```

### 3. Deploy to Devnet

```bash
# Configure Solana for devnet
solana config set --url devnet

# Airdrop SOL for testing
solana airdrop 2

# Deploy program
anchor deploy
```

### 4. Create SPL Reward Token

```bash
# Create token mint
spl-token create-token --decimals 9

# Create and fund reward pool
spl-token create-account <TOKEN_MINT>
spl-token mint <TOKEN_MINT> 1000000 <REWARD_POOL>
```

### 5. Configure Environment

Copy `client/.env.example` to `client/.env` and update:

```env
VITE_PROGRAM_ID=<YOUR_DEPLOYED_PROGRAM_ID>
VITE_REWARD_MINT=<YOUR_SPL_TOKEN_MINT>
VITE_REWARD_POOL=<REWARD_POOL_TOKEN_ACCOUNT>
VITE_SOLANA_NETWORK=devnet
```

### 6. Run Frontend

```bash
npm run dev
```

## 📖 How It Works

### User Flow

1. **Connect Wallet** - Connect Phantom or Backpack wallet
2. **Initialize Account** - Create on-chain user account (one-time)
3. **Browse Quests** - View available earning opportunities
4. **Complete Activity** - Submit review, survey, or task
5. **Validation** - Validators verify and score quality (0-100)
6. **Claim Rewards** - Receive SPL tokens based on reputation multiplier

### Reputation System

- **Beginner** (0-10 activities): 1.0x multiplier
- **Verified** (11-50 activities): 1.5x multiplier
- **Expert** (51+ activities): 2.0x multiplier

Quality scores affect reputation and future earning potential.

### Smart Contract Architecture

**Accounts:**
- `UserAccount` - PDA storing user reputation and stats
- `Quest` - Individual earning opportunity
- `Activity` - Submitted work awaiting validation

**Key Instructions:**
- `initialize_user()` - Create user account
- `create_quest()` - Admin creates new quest
- `submit_activity()` - User submits completion
- `validate_activity()` - Validator scores work
- `claim_rewards()` - Transfer SPL tokens to user

## 🔐 Security Features

- PDA-based user accounts (secure, deterministic)
- Admin-only quest creation
- Validator reputation system
- Rate limiting via on-chain checks
- Quality scoring prevents low-effort submissions
- Reward pool authority via PDA

## 🛠️ Development

### Run Tests

```bash
anchor test
```

### Build Frontend

```bash
npm run build
```

### Type Checking

```bash
npm run check
```

## 📚 Documentation

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Complete deployment guide
- **[SOLANA_PACKAGES.md](./SOLANA_PACKAGES.md)** - Required npm packages
- **[Anchor Documentation](https://www.anchor-lang.com/)**
- **[Solana Documentation](https://docs.solana.com/)**

## 🎨 Design System

Built with:
- Tailwind CSS
- Shadcn UI components
- Inter & Space Grotesk fonts
- Responsive mobile-first design
- Dark mode support (coming soon)

## 🗺️ Roadmap

### Phase 1: MVP (Current)
- ✅ Landing page
- ✅ Smart contract
- ✅ Frontend integration layer
- 🚧 Package installation
- 🚧 Wallet integration
- 🚧 Basic earning modules

### Phase 2: Enhanced Features
- Location-based quests with GPS
- Data-to-Earn with privacy
- IPFS/Arweave integration
- Merkle-tree batch claims
- Validator staking

### Phase 3: Governance
- DAO proposal system
- Reward curve adjustments
- Validator parameter voting
- Treasury management

### Phase 4: Production
- Mainnet deployment
- Security audit
- Token launch
- Mobile app (React Native)

## 💡 Technical Architecture

### Frontend Stack
- React 18 + TypeScript
- Wouter (routing)
- TanStack Query (state management)
- Solana Wallet Adapter
- Anchor Client

### Backend Stack
- Anchor Framework 0.29.0
- Solana Runtime
- SPL Token Program
- PDA-based account model

### Infrastructure
- Solana Devnet (testing)
- Express.js (API server)
- In-memory storage (demo mode)

## 🤝 Contributing

This is a demo/template project. To extend:

1. Fork the repository
2. Create feature branch
3. Deploy your own program ID
4. Submit pull request

## 📝 License

MIT License - feel free to use for your own X-to-Earn projects!

## 🔗 Resources

- [Solana Cookbook](https://solanacookbook.com/)
- [Anchor Examples](https://github.com/coral-xyz/anchor/tree/master/tests)
- [SPL Token Documentation](https://spl.solana.com/token)
- [Wallet Adapter Docs](https://github.com/solana-labs/wallet-adapter)

## ⚠️ Important Notes

### Replit Limitations

This project contains a full Anchor/Rust program that requires external compilation:

1. **Rust toolchain** not available in Replit
2. **Solana CLI** must be installed locally
3. **Anchor build** requires local environment

**Recommended Workflow:**
- Use Replit for frontend development
- Use local machine for Anchor program compilation
- Deploy from local environment to devnet
- Connect frontend to deployed program

### For Local Development

```bash
# Clone and setup
git clone <repo>
cd earnhub

# Install Rust, Solana, Anchor (see DEPLOYMENT.md)

# Build and deploy
anchor build
anchor deploy

# Run frontend
npm install
npm run dev
```

## 📧 Support

For questions about:
- **Solana/Anchor** → [Solana Discord](https://discord.gg/solana)
- **Deployment** → See DEPLOYMENT.md
- **Frontend** → Open an issue

---

**Built with ❤️ on Solana**
