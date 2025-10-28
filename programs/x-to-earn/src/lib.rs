use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

declare_id!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");

pub const ADMIN_PUBKEY: Pubkey = pubkey!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS"); // Replace with actual admin key

#[program]
pub mod x_to_earn {
    use super::*;

    /// Initialize a new user account with reputation tracking
    pub fn initialize_user(ctx: Context<InitializeUser>) -> Result<()> {
        let user_account = &mut ctx.accounts.user_account;
        user_account.authority = ctx.accounts.authority.key();
        user_account.total_activities = 0;
        user_account.reputation_score = 0;
        user_account.quality_average = 0;
        user_account.multiplier = 100; // 1.0x in basis points
        user_account.total_earned = 0;
        user_account.last_claim_time = Clock::get()?.unix_timestamp;
        msg!("User account initialized for: {}", user_account.authority);
        Ok(())
    }

    /// Create a new quest/earning opportunity (admin only)
    pub fn create_quest(
        ctx: Context<CreateQuest>,
        category: QuestCategory,
        reward_amount: u64,
        difficulty: u8,
        title: String,
        description: String,
        ipfs_hash: String,
    ) -> Result<()> {
        require!(difficulty <= 10, ErrorCode::InvalidDifficulty);
        
        let quest = &mut ctx.accounts.quest;
        quest.authority = ctx.accounts.authority.key();
        quest.category = category;
        quest.reward_amount = reward_amount;
        quest.difficulty = difficulty;
        quest.title = title;
        quest.description = description;
        quest.ipfs_hash = ipfs_hash;
        quest.total_completions = 0;
        quest.is_active = true;
        quest.created_at = Clock::get()?.unix_timestamp;
        
        msg!("Quest created: {} - {} EARN", quest.title, reward_amount);
        Ok(())
    }

    /// Submit an activity completion
    pub fn submit_activity(
        ctx: Context<SubmitActivity>,
        activity_hash: String,
        quest_id: Pubkey,
    ) -> Result<()> {
        let activity = &mut ctx.accounts.activity;
        let user_account = &mut ctx.accounts.user_account;
        let quest = &mut ctx.accounts.quest;

        require!(quest.is_active, ErrorCode::QuestInactive);

        activity.user = ctx.accounts.user.key();
        activity.quest = quest_id;
        activity.activity_hash = activity_hash;
        activity.submitted_at = Clock::get()?.unix_timestamp;
        activity.status = ActivityStatus::Pending;
        activity.quality_score = 0;

        user_account.total_activities += 1;
        quest.total_completions += 1;

        msg!("Activity submitted for quest: {}", quest.title);
        Ok(())
    }

    /// Initialize validator registry (admin only)
    pub fn initialize_validator_registry(ctx: Context<InitializeValidatorRegistry>) -> Result<()> {
        let registry = &mut ctx.accounts.validator_registry;
        registry.admin = ctx.accounts.admin.key();
        registry.validators = Vec::new();
        msg!("Validator registry initialized");
        Ok(())
    }

    /// Add validator to whitelist (admin only)
    pub fn add_validator(ctx: Context<ManageValidator>, validator: Pubkey) -> Result<()> {
        let registry = &mut ctx.accounts.validator_registry;
        require!(!registry.validators.contains(&validator), ErrorCode::ValidatorAlreadyExists);
        registry.validators.push(validator);
        msg!("Validator added: {}", validator);
        Ok(())
    }

    /// Remove validator from whitelist (admin only)
    pub fn remove_validator(ctx: Context<ManageValidator>, validator: Pubkey) -> Result<()> {
        let registry = &mut ctx.accounts.validator_registry;
        registry.validators.retain(|&v| v != validator);
        msg!("Validator removed: {}", validator);
        Ok(())
    }

    /// Validate activity (authorized validators only)
    pub fn validate_activity(
        ctx: Context<ValidateActivity>,
        quality_score: u8,
        approved: bool,
    ) -> Result<()> {
        require!(quality_score <= 100, ErrorCode::InvalidQualityScore);

        // Check validator authorization
        let validator_registry = &ctx.accounts.validator_registry;
        require!(
            validator_registry.validators.contains(&ctx.accounts.validator.key()),
            ErrorCode::UnauthorizedValidator
        );

        let activity = &mut ctx.accounts.activity;
        let user_account = &mut ctx.accounts.user_account;

        // Prevent self-validation
        require!(
            activity.user != ctx.accounts.validator.key(),
            ErrorCode::CannotSelfValidate
        );

        if approved {
            activity.status = ActivityStatus::Verified;
            activity.quality_score = quality_score;

            // Update user reputation
            let total_score = user_account.quality_average as u64 * (user_account.reputation_score as u64);
            let new_total = total_score + quality_score as u64;
            user_account.reputation_score += 1;
            user_account.quality_average = (new_total / user_account.reputation_score as u64) as u8;

            // Update multiplier based on reputation
            user_account.multiplier = calculate_multiplier(user_account.reputation_score);

            msg!("Activity verified with quality score: {}", quality_score);
        } else {
            activity.status = ActivityStatus::Rejected;
            msg!("Activity rejected");
        }

        activity.validated_at = Some(Clock::get()?.unix_timestamp);
        activity.validator = Some(ctx.accounts.validator.key());

        Ok(())
    }

    /// Claim rewards for verified activities
    pub fn claim_rewards(ctx: Context<ClaimRewards>) -> Result<()> {
        let activity = &ctx.accounts.activity;
        let user_account = &mut ctx.accounts.user_account;
        let quest = &ctx.accounts.quest;

        require!(
            activity.status == ActivityStatus::Verified,
            ErrorCode::ActivityNotVerified
        );
        require!(!activity.reward_claimed, ErrorCode::RewardAlreadyClaimed);

        // Calculate reward with multiplier
        let base_reward = quest.reward_amount;
        let multiplier = user_account.multiplier as u64;
        let reward = (base_reward * multiplier) / 100;

        // PDA seeds for reward authority
        let seeds = &[
            b"reward_authority",
            &[ctx.bumps.reward_authority],
        ];
        let signer_seeds = &[&seeds[..]];

        // Transfer tokens from reward pool to user with PDA signer
        let cpi_accounts = Transfer {
            from: ctx.accounts.reward_pool.to_account_info(),
            to: ctx.accounts.user_token_account.to_account_info(),
            authority: ctx.accounts.reward_authority.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer_seeds);
        token::transfer(cpi_ctx, reward)?;

        // Mark activity as claimed
        let activity_mut = &mut ctx.accounts.activity;
        activity_mut.reward_claimed = true;
        
        user_account.total_earned += reward;
        user_account.last_claim_time = Clock::get()?.unix_timestamp;

        msg!("Rewards claimed: {} EARN tokens", reward);
        Ok(())
    }

    /// Update quest active status (admin only)
    pub fn toggle_quest(ctx: Context<ToggleQuest>, is_active: bool) -> Result<()> {
        let quest = &mut ctx.accounts.quest;
        quest.is_active = is_active;
        msg!("Quest {} set to: {}", quest.title, if is_active { "active" } else { "inactive" });
        Ok(())
    }
}

// Helper function to calculate multiplier based on reputation
fn calculate_multiplier(reputation_score: u32) -> u16 {
    if reputation_score >= 51 {
        200 // 2.0x for Expert
    } else if reputation_score >= 11 {
        150 // 1.5x for Verified
    } else {
        100 // 1.0x for Beginner
    }
}

#[derive(Accounts)]
pub struct InitializeUser<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + UserAccount::INIT_SPACE,
        seeds = [b"user", authority.key().as_ref()],
        bump
    )]
    pub user_account: Account<'info, UserAccount>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CreateQuest<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Quest::INIT_SPACE
    )]
    pub quest: Account<'info, Quest>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SubmitActivity<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + Activity::INIT_SPACE
    )]
    pub activity: Account<'info, Activity>,
    #[account(
        mut,
        seeds = [b"user", user.key().as_ref()],
        bump
    )]
    pub user_account: Account<'info, UserAccount>,
    #[account(mut)]
    pub quest: Account<'info, Quest>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct InitializeValidatorRegistry<'info> {
    #[account(
        init,
        payer = admin,
        space = 8 + ValidatorRegistry::INIT_SPACE,
        seeds = [b"validator_registry"],
        bump
    )]
    pub validator_registry: Account<'info, ValidatorRegistry>,
    #[account(mut)]
    pub admin: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ManageValidator<'info> {
    #[account(
        mut,
        seeds = [b"validator_registry"],
        bump,
        has_one = admin
    )]
    pub validator_registry: Account<'info, ValidatorRegistry>,
    pub admin: Signer<'info>,
}

#[derive(Accounts)]
pub struct ValidateActivity<'info> {
    #[account(mut)]
    pub activity: Account<'info, Activity>,
    #[account(
        mut,
        seeds = [b"user", activity.user.as_ref()],
        bump
    )]
    pub user_account: Account<'info, UserAccount>,
    #[account(
        seeds = [b"validator_registry"],
        bump
    )]
    pub validator_registry: Account<'info, ValidatorRegistry>,
    pub validator: Signer<'info>,
}

#[derive(Accounts)]
pub struct ClaimRewards<'info> {
    #[account(mut)]
    pub activity: Account<'info, Activity>,
    #[account(
        mut,
        seeds = [b"user", user.key().as_ref()],
        bump
    )]
    pub user_account: Account<'info, UserAccount>,
    pub quest: Account<'info, Quest>,
    #[account(mut)]
    pub reward_pool: Account<'info, TokenAccount>,
    #[account(mut)]
    pub user_token_account: Account<'info, TokenAccount>,
    /// CHECK: PDA authority for reward pool
    #[account(seeds = [b"reward_authority"], bump)]
    pub reward_authority: AccountInfo<'info>,
    pub user: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ToggleQuest<'info> {
    #[account(mut, has_one = authority)]
    pub quest: Account<'info, Quest>,
    pub authority: Signer<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct UserAccount {
    pub authority: Pubkey,
    pub total_activities: u32,
    pub reputation_score: u32,
    pub quality_average: u8,
    pub multiplier: u16,
    pub total_earned: u64,
    pub last_claim_time: i64,
}

#[account]
#[derive(InitSpace)]
pub struct Quest {
    pub authority: Pubkey,
    pub category: QuestCategory,
    pub reward_amount: u64,
    pub difficulty: u8,
    #[max_len(100)]
    pub title: String,
    #[max_len(500)]
    pub description: String,
    #[max_len(64)]
    pub ipfs_hash: String,
    pub total_completions: u64,
    pub is_active: bool,
    pub created_at: i64,
}

#[account]
#[derive(InitSpace)]
pub struct Activity {
    pub user: Pubkey,
    pub quest: Pubkey,
    #[max_len(64)]
    pub activity_hash: String,
    pub submitted_at: i64,
    pub validated_at: Option<i64>,
    pub validator: Option<Pubkey>,
    pub status: ActivityStatus,
    pub quality_score: u8,
    pub reward_claimed: bool,
}

#[account]
#[derive(InitSpace)]
pub struct ValidatorRegistry {
    pub admin: Pubkey,
    #[max_len(100)]
    pub validators: Vec<Pubkey>,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum QuestCategory {
    Review,
    Survey,
    Task,
    Data,
    Location,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum ActivityStatus {
    Pending,
    Validating,
    Verified,
    Rejected,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid difficulty level. Must be between 1-10.")]
    InvalidDifficulty,
    #[msg("Quest is not active.")]
    QuestInactive,
    #[msg("Invalid quality score. Must be between 0-100.")]
    InvalidQualityScore,
    #[msg("Activity has not been verified yet.")]
    ActivityNotVerified,
    #[msg("Reward has already been claimed for this activity.")]
    RewardAlreadyClaimed,
    #[msg("Validator is not authorized.")]
    UnauthorizedValidator,
    #[msg("Cannot self-validate your own activity.")]
    CannotSelfValidate,
    #[msg("Validator already exists in the registry.")]
    ValidatorAlreadyExists,
}
