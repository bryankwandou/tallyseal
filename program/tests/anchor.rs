//! Local test with LiteSVM: loads the built .so and runs the anchor instruction.
use litesvm::LiteSVM;
use solana_address::Address;
use solana_instruction::{AccountMeta, Instruction};
use solana_keypair::Keypair;
use solana_message::Message;
use solana_signer::Signer;
use solana_transaction::Transaction;

fn kirim(svm: &mut LiteSVM, prog: Address, signer: &Keypair, data: Vec<u8>) -> Result<Vec<String>, String> {
    let ix = Instruction { program_id: prog, accounts: vec![AccountMeta::new_readonly(signer.pubkey(), true)], data };
    let msg = Message::new(&[ix], Some(&signer.pubkey()));
    let tx = Transaction::new(&[signer], msg, svm.latest_blockhash());
    svm.send_transaction(tx).map(|m| m.logs).map_err(|e| format!("{:?}", e.err))
}

#[test]
fn anchor_end_to_end() {
    let mut svm = LiteSVM::new();
    let prog = Address::new_unique();
    svm.add_program_from_file(prog, "target/deploy/tallyseal_anchor.so").unwrap();
    let path = std::env::var("TALLYSEAL_AUTHORITY").expect("set TALLYSEAL_AUTHORITY to the keypair json path");
    let bytes: Vec<u8> = serde_json_lite(&std::fs::read_to_string(path).unwrap());
    let auth = Keypair::try_from(&bytes[..]).unwrap();
    svm.airdrop(&auth.pubkey(), 1_000_000_000).unwrap(); // in-memory LiteSVM only, not a network faucet
    let mut d = vec![0u8; 106];
    d[1] = 7;
    let logs = kirim(&mut svm, prog, &auth, d.clone()).expect("authority accepted");
    assert!(logs.iter().any(|l| l.starts_with("Program data: ")), "{logs:?}");
    let other = Keypair::new();
    svm.airdrop(&other.pubkey(), 1_000_000_000).unwrap();
    assert!(kirim(&mut svm, prog, &other, d.clone()).is_err(), "other signer rejected");
    assert!(kirim(&mut svm, prog, &auth, vec![0u8; 50]).is_err(), "bad data rejected");
}

fn serde_json_lite(s: &str) -> Vec<u8> {
    s.trim().trim_start_matches('[').trim_end_matches(']').split(',').map(|x| x.trim().parse().unwrap()).collect()
}
