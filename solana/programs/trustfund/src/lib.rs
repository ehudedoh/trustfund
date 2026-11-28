use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

declare_id!("GHuRZavqTD3r1SbMsorweeP4xCaKPZ54YrLSYnib4Jpb");

pub const MIN_ELIGIBLE_SCORE: u8 = 80;
pub const PROJECT_SEED: &[u8] = b"project";
pub const VAULT_SEED: &[u8] = b"vault";
pub const TRANCHE_SEED: &[u8] = b"tranche";

#[program]
pub mod trustfund {
    use super::*;

    pub fn create_project(
        ctx: Context<CreateProject>,
        offchain_id: [u8; 16],
        requested_amount: u64,
    ) -> Result<()> {
        require!(requested_amount > 0, TrustFundError::InvalidAmount);
        let project = &mut ctx.accounts.project;
        project.sponsor = ctx.accounts.sponsor.key();
        project.beneficiary = ctx.accounts.beneficiary.key();
        project.lia_authority = ctx.accounts.lia_authority.key();
        project.mint = ctx.accounts.mint.key();
        project.offchain_id = offchain_id;
        project.requested_amount = requested_amount;
        project.deposited_amount = 0;
        project.cancelled = false;
        project.bump = ctx.bumps.project;
        project.vault_bump = ctx.bumps.vault;
        Ok(())
    }

    pub fn deposit(ctx: Context<Deposit>, amount: u64) -> Result<()> {
        require!(amount > 0, TrustFundError::InvalidAmount);
        let project = &mut ctx.accounts.project;
        require!(!project.cancelled, TrustFundError::ProjectCancelled);
        require_keys_eq!(project.sponsor, ctx.accounts.sponsor.key());
        require_keys_eq!(project.mint, ctx.accounts.sponsor_ata.mint);
        require_keys_eq!(ctx.accounts.vault.mint, project.mint);

        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.sponsor_ata.to_account_info(),
                    to: ctx.accounts.vault.to_account_info(),
                    authority: ctx.accounts.sponsor.to_account_info(),
                },
            ),
            amount,
        )?;

        project.deposited_amount = project
            .deposited_amount
            .checked_add(amount)
            .ok_or(TrustFundError::InvalidAmount)?;
        Ok(())
    }

    pub fn submit_proof(
        ctx: Context<SubmitProof>,
        tranche_index: u16,
        amount: u64,
        supplier: Pubkey,
        proof_hash: [u8; 32],
    ) -> Result<()> {
        require!(amount > 0, TrustFundError::InvalidAmount);
        let project = &ctx.accounts.project;
        require!(!project.cancelled, TrustFundError::ProjectCancelled);
        require_keys_eq!(project.beneficiary, ctx.accounts.beneficiary.key());

        let tranche = &mut ctx.accounts.tranche;
        tranche.project = project.key();
        tranche.supplier = supplier;
        tranche.index = tranche_index;
        tranche.amount = amount;
        tranche.proof_hash = proof_hash;
        tranche.attestation_hash = [0u8; 32];
        tranche.score = 0;
        tranche.proof_submitted = true;
        tranche.attested = false;
        tranche.approved = false;
        tranche.released = false;
        tranche.bump = ctx.bumps.tranche;
        Ok(())
    }

    pub fn attest_score(
        ctx: Context<AttestScore>,
        _tranche_index: u16,
        score: u8,
        attestation_hash: [u8; 32],
    ) -> Result<()> {
        let project = &ctx.accounts.project;
        let tranche = &mut ctx.accounts.tranche;
        require!(!project.cancelled, TrustFundError::ProjectCancelled);
        require_keys_eq!(project.lia_authority, ctx.accounts.lia_authority.key());
        require!(tranche.proof_submitted, TrustFundError::ProofMissing);
        require!(!tranche.attested, TrustFundError::AlreadyAttested);
        require!(score <= 100, TrustFundError::InvalidScore);

        tranche.score = score;
        tranche.attestation_hash = attestation_hash;
        tranche.attested = true;
        Ok(())
    }

    pub fn approve(ctx: Context<Approve>, _tranche_index: u16) -> Result<()> {
        let project = &ctx.accounts.project;
        let tranche = &mut ctx.accounts.tranche;
        require!(!project.cancelled, TrustFundError::ProjectCancelled);
        require_keys_eq!(project.sponsor, ctx.accounts.sponsor.key());
        require!(tranche.attested, TrustFundError::AttestationMissing);
        require!(tranche.score >= MIN_ELIGIBLE_SCORE, TrustFundError::ScoreTooLow);
        require!(!tranche.approved, TrustFundError::AlreadyApproved);
        tranche.approved = true;
        Ok(())
    }

    pub fn release_tranche(ctx: Context<ReleaseTranche>, _tranche_index: u16) -> Result<()> {
        require!(!ctx.accounts.project.cancelled, TrustFundError::ProjectCancelled);
        require!(ctx.accounts.tranche.approved, TrustFundError::NotApproved);
        require!(!ctx.accounts.tranche.released, TrustFundError::AlreadyReleased);
        require_keys_eq!(
            ctx.accounts.supplier_ata.mint,
            ctx.accounts.project.mint,
            TrustFundError::InvalidMint
        );

        let amount = ctx.accounts.tranche.amount;
        require!(
            ctx.accounts.vault.amount >= amount,
            TrustFundError::InsufficientVault
        );

        let offchain_id = ctx.accounts.project.offchain_id;
        let bump = ctx.accounts.project.bump;
        let signer_seeds: &[&[u8]] = &[PROJECT_SEED, offchain_id.as_ref(), &[bump]];

        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.vault.to_account_info(),
                    to: ctx.accounts.supplier_ata.to_account_info(),
                    authority: ctx.accounts.project.to_account_info(),
                },
                &[signer_seeds],
            ),
            amount,
        )?;

        ctx.accounts.tranche.released = true;
        Ok(())
    }

    pub fn cancel_refund(ctx: Context<CancelRefund>) -> Result<()> {
        require!(!ctx.accounts.project.cancelled, TrustFundError::ProjectCancelled);
        require_keys_eq!(ctx.accounts.project.sponsor, ctx.accounts.sponsor.key());
        require_keys_eq!(ctx.accounts.sponsor_ata.mint, ctx.accounts.project.mint);

        let remaining = ctx.accounts.vault.amount;
        if remaining > 0 {
            let offchain_id = ctx.accounts.project.offchain_id;
            let bump = ctx.accounts.project.bump;
            let signer_seeds: &[&[u8]] = &[PROJECT_SEED, offchain_id.as_ref(), &[bump]];
            token::transfer(
                CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    Transfer {
                        from: ctx.accounts.vault.to_account_info(),
                        to: ctx.accounts.sponsor_ata.to_account_info(),
                        authority: ctx.accounts.project.to_account_info(),
                    },
                    &[signer_seeds],
                ),
                remaining,
            )?;
        }

        ctx.accounts.project.cancelled = true;
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(offchain_id: [u8; 16])]
pub struct CreateProject<'info> {
    #[account(mut)]
    pub sponsor: Signer<'info>,
    /// CHECK: off-chain beneficiary wallet, stored on the project.
    pub beneficiary: UncheckedAccount<'info>,
    /// CHECK: Lia attestation authority stored on the project.
    pub lia_authority: UncheckedAccount<'info>,
    pub mint: Account<'info, Mint>,
    #[account(
        init,
        payer = sponsor,
        space = Project::SIZE,
        seeds = [PROJECT_SEED, offchain_id.as_ref()],
        bump
    )]
    pub project: Account<'info, Project>,
    #[account(
        init,
        payer = sponsor,
        token::mint = mint,
        token::authority = project,
        seeds = [VAULT_SEED, project.key().as_ref()],
        bump
    )]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Deposit<'info> {
    pub sponsor: Signer<'info>,
    #[account(mut, seeds = [PROJECT_SEED, project.offchain_id.as_ref()], bump = project.bump)]
    pub project: Account<'info, Project>,
    #[account(mut, seeds = [VAULT_SEED, project.key().as_ref()], bump = project.vault_bump)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut)]
    pub sponsor_ata: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
#[instruction(tranche_index: u16)]
pub struct SubmitProof<'info> {
    #[account(mut)]
    pub beneficiary: Signer<'info>,
    #[account(seeds = [PROJECT_SEED, project.offchain_id.as_ref()], bump = project.bump)]
    pub project: Account<'info, Project>,
    #[account(
        init,
        payer = beneficiary,
        space = TrancheAccount::SIZE,
        seeds = [TRANCHE_SEED, project.key().as_ref(), &tranche_index.to_le_bytes()],
        bump
    )]
    pub tranche: Account<'info, TrancheAccount>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(tranche_index: u16)]
pub struct AttestScore<'info> {
    pub lia_authority: Signer<'info>,
    #[account(seeds = [PROJECT_SEED, project.offchain_id.as_ref()], bump = project.bump)]
    pub project: Account<'info, Project>,
    #[account(
        mut,
        seeds = [TRANCHE_SEED, project.key().as_ref(), &tranche_index.to_le_bytes()],
        bump = tranche.bump
    )]
    pub tranche: Account<'info, TrancheAccount>,
}

#[derive(Accounts)]
#[instruction(tranche_index: u16)]
pub struct Approve<'info> {
    pub sponsor: Signer<'info>,
    #[account(seeds = [PROJECT_SEED, project.offchain_id.as_ref()], bump = project.bump)]
    pub project: Account<'info, Project>,
    #[account(
        mut,
        seeds = [TRANCHE_SEED, project.key().as_ref(), &tranche_index.to_le_bytes()],
        bump = tranche.bump
    )]
    pub tranche: Account<'info, TrancheAccount>,
}

#[derive(Accounts)]
#[instruction(tranche_index: u16)]
pub struct ReleaseTranche<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut, seeds = [PROJECT_SEED, project.offchain_id.as_ref()], bump = project.bump)]
    pub project: Account<'info, Project>,
    #[account(
        mut,
        seeds = [TRANCHE_SEED, project.key().as_ref(), &tranche_index.to_le_bytes()],
        bump = tranche.bump,
        has_one = project
    )]
    pub tranche: Account<'info, TrancheAccount>,
    #[account(mut, seeds = [VAULT_SEED, project.key().as_ref()], bump = project.vault_bump)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut)]
    pub supplier_ata: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct CancelRefund<'info> {
    #[account(mut)]
    pub sponsor: Signer<'info>,
    #[account(mut, seeds = [PROJECT_SEED, project.offchain_id.as_ref()], bump = project.bump)]
    pub project: Account<'info, Project>,
    #[account(mut, seeds = [VAULT_SEED, project.key().as_ref()], bump = project.vault_bump)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut)]
    pub sponsor_ata: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[account]
pub struct Project {
    pub sponsor: Pubkey,
    pub beneficiary: Pubkey,
    pub lia_authority: Pubkey,
    pub mint: Pubkey,
    pub offchain_id: [u8; 16],
    pub requested_amount: u64,
    pub deposited_amount: u64,
    pub cancelled: bool,
    pub bump: u8,
    pub vault_bump: u8,
}

impl Project {
    pub const SIZE: usize = 8 + 32 + 32 + 32 + 32 + 16 + 8 + 8 + 1 + 1 + 1;
}

#[account]
pub struct TrancheAccount {
    pub project: Pubkey,
    pub supplier: Pubkey,
    pub index: u16,
    pub amount: u64,
    pub proof_hash: [u8; 32],
    pub attestation_hash: [u8; 32],
    pub score: u8,
    pub proof_submitted: bool,
    pub attested: bool,
    pub approved: bool,
    pub released: bool,
    pub bump: u8,
}

impl TrancheAccount {
    pub const SIZE: usize = 8 + 32 + 32 + 2 + 8 + 32 + 32 + 1 + 1 + 1 + 1 + 1 + 1;
}

#[error_code]
pub enum TrustFundError {
    #[msg("Invalid amount")]
    InvalidAmount,
    #[msg("Project is cancelled")]
    ProjectCancelled,
    #[msg("Proof has not been submitted")]
    ProofMissing,
    #[msg("Score already attested")]
    AlreadyAttested,
    #[msg("Invalid score")]
    InvalidScore,
    #[msg("Lia attestation is missing")]
    AttestationMissing,
    #[msg("Score is below the on-chain eligibility threshold")]
    ScoreTooLow,
    #[msg("Already approved")]
    AlreadyApproved,
    #[msg("Tranche is not approved")]
    NotApproved,
    #[msg("Tranche already released")]
    AlreadyReleased,
    #[msg("Mint mismatch")]
    InvalidMint,
    #[msg("Vault has insufficient funds")]
    InsufficientVault,
}
