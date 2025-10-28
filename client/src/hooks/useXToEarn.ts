/* 
 * IMPORTANT: This file requires Solana packages to be installed.
 * Run: npm install @solana/web3.js @coral-xyz/anchor @solana/wallet-adapter-base
 * 
 * See SOLANA_PACKAGES.md for complete installation instructions.
 */

import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Program, AnchorProvider, web3, BN } from '@coral-xyz/anchor';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import idl from '@/idl/x_to_earn.json';
import { PROGRAM_ID, REWARD_MINT, REWARD_POOL } from '@/lib/solana-config';

export type QuestCategory = 'Review' | 'Survey' | 'Task' | 'Data' | 'Location';
export type ActivityStatus = 'Pending' | 'Validating' | 'Verified' | 'Rejected';

export interface UserAccount {
  authority: PublicKey;
  totalActivities: number;
  reputationScore: number;
  qualityAverage: number;
  multiplier: number;
  totalEarned: BN;
  lastClaimTime: BN;
}

export interface Quest {
  authority: PublicKey;
  category: QuestCategory;
  rewardAmount: BN;
  difficulty: number;
  title: string;
  description: string;
  ipfsHash: string;
  totalCompletions: BN;
  isActive: boolean;
  createdAt: BN;
}

export interface Activity {
  user: PublicKey;
  quest: PublicKey;
  activityHash: string;
  submittedAt: BN;
  validatedAt: BN | null;
  validator: PublicKey | null;
  status: ActivityStatus;
  qualityScore: number;
  rewardClaimed: boolean;
}

export function useXToEarn() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const queryClient = useQueryClient();

  // Initialize Anchor provider and program
  const getProvider = () => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }

    const provider = new AnchorProvider(
      connection,
      wallet as any,
      { commitment: 'confirmed' }
    );

    return provider;
  };

  const getProgram = () => {
    const provider = getProvider();
    return new Program(idl as any, PROGRAM_ID, provider);
  };

  // Derive PDA for user account
  const getUserAccountPDA = async (userPubkey: PublicKey) => {
    const [pda] = await PublicKey.findProgramAddress(
      [Buffer.from('user'), userPubkey.toBuffer()],
      PROGRAM_ID
    );
    return pda;
  };

  // Query: Fetch user account
  const { data: userAccount, isLoading: isLoadingUser } = useQuery({
    queryKey: ['userAccount', wallet.publicKey?.toString()],
    queryFn: async () => {
      if (!wallet.publicKey) return null;
      
      try {
        const program = getProgram();
        const userPDA = await getUserAccountPDA(wallet.publicKey);
        const account = await program.account.userAccount.fetch(userPDA);
        return account as UserAccount;
      } catch (error) {
        console.log('User account not initialized yet');
        return null;
      }
    },
    enabled: !!wallet.publicKey,
  });

  // Mutation: Initialize user account
  const initializeUser = useMutation({
    mutationFn: async () => {
      if (!wallet.publicKey) throw new Error('Wallet not connected');

      const program = getProgram();
      const userPDA = await getUserAccountPDA(wallet.publicKey);

      const tx = await program.methods
        .initializeUser()
        .accounts({
          userAccount: userPDA,
          authority: wallet.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      return tx;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userAccount'] });
    },
  });

  // Mutation: Create quest (admin only)
  const createQuest = useMutation({
    mutationFn: async (params: {
      category: QuestCategory;
      rewardAmount: number;
      difficulty: number;
      title: string;
      description: string;
      ipfsHash?: string;
    }) => {
      if (!wallet.publicKey) throw new Error('Wallet not connected');

      const program = getProgram();
      const questKeypair = web3.Keypair.generate();

      const categoryEnum = { [params.category.toLowerCase()]: {} };

      const tx = await program.methods
        .createQuest(
          categoryEnum,
          new BN(params.rewardAmount * 1e9), // Convert to lamports
          params.difficulty,
          params.title,
          params.description,
          params.ipfsHash || ''
        )
        .accounts({
          quest: questKeypair.publicKey,
          authority: wallet.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([questKeypair])
        .rpc();

      return { tx, questId: questKeypair.publicKey.toString() };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quests'] });
    },
  });

  // Query: Fetch all quests
  const { data: quests, isLoading: isLoadingQuests } = useQuery({
    queryKey: ['quests'],
    queryFn: async () => {
      const program = getProgram();
      const allQuests = await program.account.quest.all();
      return allQuests.map(q => ({
        publicKey: q.publicKey,
        ...q.account,
      })) as (Quest & { publicKey: PublicKey })[];
    },
    enabled: !!wallet.publicKey,
  });

  // Mutation: Submit activity
  const submitActivity = useMutation({
    mutationFn: async (params: {
      questId: string;
      activityHash: string;
    }) => {
      if (!wallet.publicKey) throw new Error('Wallet not connected');

      const program = getProgram();
      const activityKeypair = web3.Keypair.generate();
      const userPDA = await getUserAccountPDA(wallet.publicKey);
      const questPubkey = new PublicKey(params.questId);

      const tx = await program.methods
        .submitActivity(params.activityHash, questPubkey)
        .accounts({
          activity: activityKeypair.publicKey,
          userAccount: userPDA,
          quest: questPubkey,
          user: wallet.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([activityKeypair])
        .rpc();

      return { tx, activityId: activityKeypair.publicKey.toString() };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['userAccount'] });
    },
  });

  // Query: Fetch user activities
  const { data: activities, isLoading: isLoadingActivities } = useQuery({
    queryKey: ['activities', wallet.publicKey?.toString()],
    queryFn: async () => {
      if (!wallet.publicKey) return [];

      const program = getProgram();
      const allActivities = await program.account.activity.all();
      
      // Filter activities by current user
      return allActivities
        .filter(a => a.account.user.toString() === wallet.publicKey!.toString())
        .map(a => ({
          publicKey: a.publicKey,
          ...a.account,
        })) as (Activity & { publicKey: PublicKey })[];
    },
    enabled: !!wallet.publicKey,
  });

  // Mutation: Validate activity (validator only)
  const validateActivity = useMutation({
    mutationFn: async (params: {
      activityId: string;
      qualityScore: number;
      approved: boolean;
    }) => {
      if (!wallet.publicKey) throw new Error('Wallet not connected');

      const program = getProgram();
      const activityPubkey = new PublicKey(params.activityId);
      
      // Fetch activity to get user
      const activityAccount = await program.account.activity.fetch(activityPubkey);
      const userPDA = await getUserAccountPDA(activityAccount.user as PublicKey);

      const tx = await program.methods
        .validateActivity(params.qualityScore, params.approved)
        .accounts({
          activity: activityPubkey,
          userAccount: userPDA,
          validator: wallet.publicKey,
        })
        .rpc();

      return tx;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['userAccount'] });
    },
  });

  // Mutation: Claim rewards
  const claimRewards = useMutation({
    mutationFn: async (params: {
      activityId: string;
      questId: string;
      userTokenAccount: string;
    }) => {
      if (!wallet.publicKey) throw new Error('Wallet not connected');
      if (!REWARD_POOL) throw new Error('Reward pool not configured');

      const program = getProgram();
      const activityPubkey = new PublicKey(params.activityId);
      const questPubkey = new PublicKey(params.questId);
      const userPDA = await getUserAccountPDA(wallet.publicKey);

      // Derive reward authority PDA
      const [rewardAuthority] = await PublicKey.findProgramAddress(
        [Buffer.from('reward_authority')],
        PROGRAM_ID
      );

      const tx = await program.methods
        .claimRewards()
        .accounts({
          activity: activityPubkey,
          userAccount: userPDA,
          quest: questPubkey,
          rewardPool: REWARD_POOL,
          userTokenAccount: new PublicKey(params.userTokenAccount),
          rewardAuthority,
          user: wallet.publicKey,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .rpc();

      return tx;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['userAccount'] });
    },
  });

  // Mutation: Toggle quest active status
  const toggleQuest = useMutation({
    mutationFn: async (params: {
      questId: string;
      isActive: boolean;
    }) => {
      if (!wallet.publicKey) throw new Error('Wallet not connected');

      const program = getProgram();
      const questPubkey = new PublicKey(params.questId);

      const tx = await program.methods
        .toggleQuest(params.isActive)
        .accounts({
          quest: questPubkey,
          authority: wallet.publicKey,
        })
        .rpc();

      return tx;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quests'] });
    },
  });

  return {
    // State
    userAccount,
    quests,
    activities,
    isLoadingUser,
    isLoadingQuests,
    isLoadingActivities,
    isConnected: !!wallet.publicKey,
    publicKey: wallet.publicKey,

    // Mutations
    initializeUser: initializeUser.mutate,
    createQuest: createQuest.mutate,
    submitActivity: submitActivity.mutate,
    validateActivity: validateActivity.mutate,
    claimRewards: claimRewards.mutate,
    toggleQuest: toggleQuest.mutate,

    // Mutation states
    isInitializing: initializeUser.isPending,
    isCreatingQuest: createQuest.isPending,
    isSubmitting: submitActivity.isPending,
    isValidating: validateActivity.isPending,
    isClaiming: claimRewards.isPending,
    isToggling: toggleQuest.isPending,
  };
}
