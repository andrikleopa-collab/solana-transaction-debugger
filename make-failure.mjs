import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { Connection, Keypair, SystemProgram, Transaction } from "@solana/web3.js";

const connection = new Connection("https://api.devnet.solana.com", "confirmed");
const file = "devnet-wallet.json"; // test wallet only, never commit it

const wallet = existsSync(file)
  ? Keypair.fromSecretKey(Uint8Array.from(JSON.parse(readFileSync(file, "utf8"))))
  : Keypair.generate();
if (!existsSync(file)) writeFileSync(file, JSON.stringify([...wallet.secretKey]));

const balance = await connection.getBalance(wallet.publicKey);
console.log("Address:", wallet.publicKey.toBase58(), "\nBalance:", balance, "lamports");

if (balance === 0) {
  console.log("Fund this address at https://faucet.solana.com (Devnet), then run again.");
} else {
  // Ask to send more than the wallet holds, so the transfer must fail.
  const tx = new Transaction().add(SystemProgram.transfer({
    fromPubkey: wallet.publicKey,
    toPubkey: Keypair.generate().publicKey,
    lamports: balance + 1_000_000_000,
  }));
  // skipPreflight sends it without simulating first, so the failure is recorded.
  const signature = await connection.sendTransaction(tx, [wallet], { skipPreflight: true });
  console.log("Signature:", signature);
}
