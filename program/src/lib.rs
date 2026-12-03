//! Tallyseal anchor program (Pinocchio, no allocator, no extra crates).
//!
//! One instruction, `anchor` (tag 0). It accepts the hashes of a single form
//! response and writes them to the program log, so anyone can read them back
//! from the transaction on a block explorer. Only the fixed AUTHORITY key may
//! sign, which stops third parties from planting fake anchors.
//!
//! Instruction data (106 bytes):
//!   0        tag            u8   (0 = anchor)
//!   1..9     sequence       u64  little endian, position in the hash chain
//!   9        chain          u8   (0 = live responses, 1 = test responses)
//!   10..42   response hash  [u8; 32]  SHA-256 of the canonical response
//!   42..74   chain hash     [u8; 32]  SHA-256(previous chain hash + response hash)
//!   74..106  schema hash    [u8; 32]  SHA-256 of the canonical form schema
//!
//! Accounts:
//!   0  authority  signer
#![cfg_attr(target_os = "solana", no_std)]

use pinocchio::{error::ProgramError, AccountView, Address, ProgramResult};

#[cfg(target_os = "solana")]
mod rt {
    pinocchio::program_entrypoint!(crate::process_instruction);
    pinocchio::no_allocator!();
    pinocchio::nostd_panic_handler!();
}

/// Server key that signs every anchor transaction.
/// Base58: Bj3ryZWnB3a7nCBdnMTfwQt71AFhsweQDGW77i5UPosy
pub const AUTHORITY: Address = Address::new_from_array([
    159, 90, 127, 184, 187, 177, 11, 208, 33, 210, 111, 249, 22, 119, 83, 251, 18, 114, 95, 223, 38, 167, 197, 215, 125, 80,
    14, 112, 136, 114, 65, 228,
]);

pub const TAG_ANCHOR: u8 = 0;
pub const DATA_LEN: usize = 106;
/// Prefix of the log entry, so indexers can tell these records apart.
pub const LOG_PREFIX: &[u8] = b"tallyseal:v1";

pub fn process_instruction(_program_id: &Address, accounts: &mut [AccountView], data: &[u8]) -> ProgramResult {
    check(accounts, data)?;
    log(&data[1..]);
    Ok(())
}

/// Validation kept separate from logging so it can be unit tested on the host.
pub fn check(accounts: &[AccountView], data: &[u8]) -> ProgramResult {
    let authority = accounts.first().ok_or(ProgramError::NotEnoughAccountKeys)?;
    check_parts(authority.is_signer(), authority.address(), data)
}

pub fn check_parts(is_signer: bool, key: &Address, data: &[u8]) -> ProgramResult {
    if !is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    if key != &AUTHORITY {
        return Err(ProgramError::IncorrectAuthority);
    }
    if data.len() != DATA_LEN || data[0] != TAG_ANCHOR || data[9] > 1 {
        return Err(ProgramError::InvalidInstructionData);
    }
    Ok(())
}

#[cfg(target_os = "solana")]
fn log(payload: &[u8]) {
    let parts: [&[u8]; 2] = [LOG_PREFIX, payload];
    // SAFETY: sol_log_data reads `len` (pointer, length) pairs; a slice of slices has exactly that layout.
    unsafe { pinocchio::syscalls::sol_log_data(parts.as_ptr() as *const u8, parts.len() as u64) };
}

#[cfg(not(target_os = "solana"))]
fn log(_payload: &[u8]) {}

#[cfg(test)]
mod tests {
    use super::*;

    fn data() -> [u8; DATA_LEN] {
        let mut d = [7u8; DATA_LEN];
        d[0] = TAG_ANCHOR;
        d[9] = 1;
        d
    }

    #[test]
    fn accepts_authority_signature() {
        assert_eq!(check_parts(true, &AUTHORITY, &data()), Ok(()));
    }

    #[test]
    fn rejects_missing_signature() {
        assert_eq!(check_parts(false, &AUTHORITY, &data()), Err(ProgramError::MissingRequiredSignature));
    }

    #[test]
    fn rejects_other_signer() {
        let other = Address::new_from_array([0u8; 32]);
        assert_eq!(check_parts(true, &other, &data()), Err(ProgramError::IncorrectAuthority));
    }

    #[test]
    fn rejects_bad_data() {
        assert!(check_parts(true, &AUTHORITY, &data()[..50]).is_err());
        let mut d = data();
        d[0] = 9;
        assert!(check_parts(true, &AUTHORITY, &d).is_err());
        let mut d = data();
        d[9] = 2;
        assert!(check_parts(true, &AUTHORITY, &d).is_err());
    }
}
