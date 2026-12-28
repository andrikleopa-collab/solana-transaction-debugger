import type { Transaction } from "./diagnose.js";

export type Network = "devnet" | "mainnet";

export async function getTransaction(
  signature: string, network: Network, apiKey: string,
): Promise<Transaction | null> {
  const response = await fetch(`https://${network}.helius-rpc.com/?api-key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      jsonrpc: "2.0", id: 1, method: "getTransaction",
      params: [signature, {
        encoding: "json", commitment: "confirmed", maxSupportedTransactionVersion: 0,
      }],
    }),
  });
  // Never print the URL: it contains the API key.
  if (!response.ok) throw new Error(`RPC request failed with HTTP ${response.status}`);
  const body = (await response.json()) as {
    result?: Transaction | null; error?: { message: string };
  };
  if (body.error) throw new Error(`RPC error: ${body.error.message}`);
  if (body.result === undefined) throw new Error("RPC reply had no result");
  return body.result;
}
