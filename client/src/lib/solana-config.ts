import { clusterApiUrl, PublicKey } from '@solana/web3.js';

export const SOLANA_NETWORK = (import.meta.env.VITE_SOLANA_NETWORK || 'devnet') as 'devnet' | 'mainnet-beta' | 'testnet';
export const RPC_ENDPOINT = import.meta.env.VITE_SOLANA_RPC_HOST || clusterApiUrl(SOLANA_NETWORK);
export const PROGRAM_ID = new PublicKey(import.meta.env.VITE_PROGRAM_ID || 'Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS');
export const REWARD_MINT = import.meta.env.VITE_REWARD_MINT ? new PublicKey(import.meta.env.VITE_REWARD_MINT) : null;
export const REWARD_POOL = import.meta.env.VITE_REWARD_POOL ? new PublicKey(import.meta.env.VITE_REWARD_POOL) : null;

export const QUEST_CATEGORIES = {
  REVIEW: { Review: {} },
  SURVEY: { Survey: {} },
  TASK: { Task: {} },
  DATA: { Data: {} },
  LOCATION: { Location: {} },
} as const;

export const ACTIVITY_STATUS = {
  PENDING: { Pending: {} },
  VALIDATING: { Validating: {} },
  VERIFIED: { Verified: {} },
  REJECTED: { Rejected: {} },
} as const;
