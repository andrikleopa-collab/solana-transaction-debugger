export interface Transaction {
  meta: { err: unknown; fee: number; logMessages?: string[] | null } | null;
}

export interface Diagnosis {
  status: "SUCCESS" | "FAILED" | "NOT FOUND" | "UNKNOWN";
  feeSol?: number;
  error?: string;
  logs: string[];
  nextSteps: string[];
}

const LAMPORTS_PER_SOL = 1_000_000_000;

// Each rule searches the error and logs for a known phrase.
const RULES: { pattern: RegExp; advice: string }[] = [
  { pattern: /insufficient (lamports|funds)/i,
    advice: "Check the balance of the account paying for this step, then retry." },
  { pattern: /exceeded CUs meter|ComputationalBudgetExceeded/i,
    advice: "The transaction ran out of compute units. Simulate it and raise the limit." },
  { pattern: /AnchorError/,
    advice: "Read the Anchor error name and message in the logs." },
  { pattern: /"Custom"/,
    advice: "This code is defined by the failing program. Look it up in that program's source or IDL." },
];

export function diagnose(tx: Transaction | null): Diagnosis {
  if (tx === null) {
    return { status: "NOT FOUND", logs: [], nextSteps: [
      "Check the network: devnet and mainnet are separate.",
      "It may not be confirmed yet, or may never have been recorded.",
    ] };
  }
  if (tx.meta === null) {
    return { status: "UNKNOWN", logs: [], nextSteps: ["No status data was returned. Try again."] };
  }
  const logs = tx.meta.logMessages ?? [];
  const feeSol = tx.meta.fee / LAMPORTS_PER_SOL;
  if (tx.meta.err === null) {
    return { status: "SUCCESS", feeSol, logs, nextSteps: [] };
  }
  const error = JSON.stringify(tx.meta.err);
  const text = [error, ...logs].join("\n");
  const match = RULES.find((rule) => rule.pattern.test(text));
  return {
    status: "FAILED", feeSol, error, logs,
    nextSteps: [match?.advice ?? "No known pattern. Read the last program logs before the failure."],
  };
}
