import { diagnose } from "./diagnose.js";
import { getTransaction } from "./rpc.js";

async function main(): Promise<number> {
  const [signature, network = "devnet"] = process.argv.slice(2);
  const apiKey = process.env.HELIUS_API_KEY;

  // Signatures are base58 text, which leaves out 0, O, I and l.
  if (!signature || !/^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(signature)
      || (network !== "devnet" && network !== "mainnet")) {
    console.error("Usage: npm run debug -- <signature> [devnet|mainnet]");
    return 1;
  }
  if (!apiKey) {
    console.error("HELIUS_API_KEY is missing from .env");
    return 1;
  }

  const result = diagnose(await getTransaction(signature, network, apiKey));
  console.log(`Status:  ${result.status}\nNetwork: ${network}`);
  if (result.feeSol !== undefined) console.log(`Fee:     ${result.feeSol} SOL`);
  if (result.error) console.log(`Error:   ${result.error}`);
  if (result.logs.length) console.log(`\nProgram logs:\n  ${result.logs.join("\n  ")}`);
  if (result.nextSteps.length) console.log(`\nNext steps:\n- ${result.nextSteps.join("\n- ")}`);
  return result.status === "SUCCESS" ? 0 : 2;
}

main().then(
  (code) => { process.exitCode = code; },
  (error: Error) => {
    console.error(`Could not check: ${error.message}`);
    process.exitCode = 1;
  },
);
