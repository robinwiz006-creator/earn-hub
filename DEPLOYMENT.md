# X-to-Earn Solana Deployment Guide

This guide explains how to deploy the Anchor program and set up the complete X-to-Earn ecosystem on Solana devnet.

## Prerequisites

### 1. Install Rust
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env
rustup component add rustfmt
```

### 2. Install Solana CLI
```bash
sh -c "$(curl -sSfL https://release.solana.com/v1.17.0/install)"
export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
```

### 3. Install Anchor Framework
```bash
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install 0.29.0
avm use 0.29.0
```

### 4. Configure Solana for Devnet
```bash
solana config set --url devnet
solana-keygen new
solana airdrop 2
```

## Build & Deploy Anchor Program

### 1. Build the Program
```bash
anchor build
```

This will compile the Rust program and generate:
- `target/deploy/x_to_earn.so` - The compiled program
- `target/idl/x_to_earn.json` - The Interface Definition Language file
- `target/types/x_to_earn.ts` - TypeScript types

### 2. Update Program ID

After first build, get your program ID:
```bash
solana address -k target/deploy/x_to_earn-keypair.json
```

Update the program ID in:
- `Anchor.toml` (programs.devnet and programs.localnet)
- `programs/x-to-earn/src/lib.rs` (declare_id! macro)

Rebuild after updating:
```bash
anchor build
```

### 3. Deploy to Devnet
```bash
anchor deploy
```

Verify deployment:
```bash
solana program show <YOUR_PROGRAM_ID>
```

## Create SPL Reward Token

### 1. Create Token Mint
```bash
spl-token create-token --decimals 9
```

Save the token mint address - this is your EARN token!

### 2. Create Token Accounts
```bash
# Create reward pool account
spl-token create-account <TOKEN_MINT_ADDRESS>

# Fund reward pool
spl-token mint <TOKEN_MINT_ADDRESS> 1000000 <REWARD_POOL_ACCOUNT>
```

### 3. Create Token Account Authority PDA

The program uses a PDA to control the reward pool. This is handled in the smart contract with seeds: `[b"reward_authority"]`

## Configure Frontend

### 1. Copy IDL to Frontend
```bash
cp target/idl/x_to_earn.json client/src/idl/x_to_earn.json
cp target/types/x_to_earn.ts client/src/types/x_to_earn.ts
```

### 2. Update Environment Variables

Create `client/.env`:
```env
VITE_PROGRAM_ID=<YOUR_DEPLOYED_PROGRAM_ID>
VITE_REWARD_MINT=<YOUR_SPL_TOKEN_MINT_ADDRESS>
VITE_REWARD_POOL=<REWARD_POOL_TOKEN_ACCOUNT>
VITE_SOLANA_NETWORK=devnet
```

### 3. Install Frontend Dependencies
```bash
npm install @solana/web3.js @solana/wallet-adapter-react @solana/wallet-adapter-react-ui @solana/wallet-adapter-wallets @solana/wallet-adapter-base @coral-xyz/anchor
```

## Testing

### Run Anchor Tests
```bash
anchor test
```

### Manual Testing Flow

1. **Initialize User Account**
```bash
anchor run init-user
```

2. **Create a Quest (Admin)**
```bash
anchor run create-quest
```

3. **Submit Activity**
```bash
anchor run submit-activity
```

4. **Validate Activity (Validator)**
```bash
anchor run validate-activity
```

5. **Claim Rewards**
```bash
anchor run claim-rewards
```

## Admin Setup

### Create Admin Wallet
The wallet used to deploy the program is automatically the admin for creating quests.

### Fund Reward Pool
Ensure the reward pool token account has sufficient tokens:
```bash
spl-token balance <REWARD_POOL_ACCOUNT>
```

## Validator Setup

Validators need to:
1. Have a Solana wallet with SOL for transaction fees
2. Be authorized (implement your validation logic)
3. Call `validate_activity` instruction with quality scores

## Production Checklist

Before mainnet deployment:

- [ ] Comprehensive testing on devnet
- [ ] Security audit of smart contract
- [ ] Set up proper admin multi-sig wallet
- [ ] Configure validator network
- [ ] Establish governance process
- [ ] Set up monitoring and alerting
- [ ] Create token vesting schedule
- [ ] Document all program addresses
- [ ] Set up rate limiting
- [ ] Implement circuit breakers

## Program Addresses (Devnet)

Document your deployed addresses:

```
Program ID: <YOUR_PROGRAM_ID>
Reward Token Mint: <TOKEN_MINT>
Reward Pool: <POOL_ACCOUNT>
Admin Wallet: <ADMIN_PUBKEY>
```

## Troubleshooting

### Insufficient Funds
```bash
solana airdrop 2
```

### Build Errors
```bash
anchor clean
anchor build
```

### Program Already Deployed
```bash
anchor upgrade --program-id <PROGRAM_ID> target/deploy/x_to_earn.so
```

## Resources

- [Anchor Documentation](https://www.anchor-lang.com/)
- [Solana Documentation](https://docs.solana.com/)
- [SPL Token Documentation](https://spl.solana.com/token)
- [Solana Cookbook](https://solanacookbook.com/)
