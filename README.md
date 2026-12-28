# Solana transaction debugger

A command-line tool that looks up a Solana transaction through Helius RPC and
suggests what to check when it fails. Needs Node.js 20.6 or newer.

    npm ci
    cp .env.example .env      # then add your Helius API key
    npm test                  # offline
    npm run debug -- <signature> devnet

Exit codes: 0 success, 1 could not check, 2 failed, not found or unknown.

## Troubleshooting

- **NOT FOUND:** check the network. A transaction rejected before reaching
  the chain (for example in pre-send simulation) has nothing to look up.
- **HTTP 401:** check the API key. **HTTP 429:** slow down or check your credits.
- **Failed:** a fee can still be charged. Read the logs from the bottom up.

## Limits

It recognises only a few error patterns, and its advice is a starting point,
not a confirmed cause. Tests use made-up responses.

## Reproduce a failure
`node make-failure.mjs` uses a throwaway devnet wallet to send more than it
holds. Fund it at faucet.solana.com, run it again, then debug the signature.

In my run, the transfer failed with insufficient lamports and the fee was
still charged.
