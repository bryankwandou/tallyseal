# Tallyseal anchor program

Pinocchio program on Solana devnet. Program ID: `8adGEvSW3VP45uULqdZuBZuXQLx7q841htESdpHCb1bz` (https://explorer.solana.com/address/8adGEvSW3VP45uULqdZuBZuXQLx7q841htESdpHCb1bz?cluster=devnet).

One instruction (tag 0, 106 bytes): sequence u64, chain byte, response hash, chain hash, schema hash. Only the authority `Bj3ryZWnB3a7nCBdnMTfwQt71AFhsweQDGW77i5UPosy` may sign. The data is written to the program log with `sol_log_data`.

Build: `cargo build-sbf --arch v3` (devnet no longer accepts new SBPF v0 to v2 programs, SIMD-0500). Tests: `cargo test` (host) and `TALLYSEAL_AUTHORITY=<keypair> cargo test --test anchor` (LiteSVM, in-memory).
