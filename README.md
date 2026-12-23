# n8n-nodes-cryptoapis

This is an [n8n](https://n8n.io/) community node for [Crypto APIs](https://cryptoapis.io/). It lets you use Crypto APIs blockchain services directly in your n8n workflows.

Crypto APIs provides unified blockchain APIs for 15+ blockchains including Bitcoin, Ethereum, Polygon, Avalanche (C-Chain), XRP, Solana, and more.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

## Credentials

You need a Crypto APIs API key to use this node. Get one at [app.cryptoapis.io](https://app.cryptoapis.io/).

The credential supports an optional **API URL** field for users with custom API setups. The default is `https://rest.cryptoapis.io`.

The AML and KYT operations use a separate **AML API URL** field, defaulting to `https://aml.cryptoapis.io`. Override it only for a custom setup — see the [AML](#aml) and [KYT](#kyt) sections below.

### A note on masked fields

**Token Amount** and **Token ID** fields render as masked inputs (dots instead of characters). They are **not** secrets — they are public on-chain values such as a transfer amount, an ERC-721 NFT index, or a Tezos FA2 token index, and none of them are sensitive.

They are masked because n8n's community-node rules treat any parameter whose *name* contains "token" as a credential, and the rule's exemption list cannot be extended by a package. Renaming the fields would remove the masking, but n8n discards a saved parameter whose name no longer matches the node, which would silently break existing workflows. The rename is planned for the next major version, with a migration note.

If you need to check what you typed, you can widen the field or paste the value into a Set node first.

## Resources & Operations

### AML
Anti-money-laundering risk checks. These operations call the dedicated AML API host (`https://aml.cryptoapis.io`, configurable via the credential's `AML API URL` field) rather than the main REST API, and are billed in checks. **Verify Address** flags an address associated with fraud, sanctions, ransomware, exploits or darknet markets, returning a risk score, risk band and the flagging sources. **Screen Transaction** screens a transaction across 19 blockchains (EVM, UTXO, XRP, Solana, Tezos, Kaspa, Tron), returning the flagged participants with their roles, scores, severities and categories. **Get Address Exposure** returns the risky entities (sanctions, darknet markets, ransomware, etc) an address is connected to and the share of funds involved. **List Address Exposure Paths** returns the fund-flow paths that connect an address to those risky entities, with cursor-based pagination (`Limit`, `Starting After`, optional `Root Address`) — it fetches one page per call and does not auto-paginate, so feed the returned `nextStartingAfter` back into a subsequent call yourself.

The two exposure operations support a narrower set of 13 blockchains — ethereum, binance-smart-chain, ethereum-classic, polygon, tron, bitcoin, bitcoin-cash, litecoin, dogecoin, dash, zcash, xrp, solana — since not every chain Screen Transaction covers has an exposure graph.

> **These operations are billed in checks** — 1 check per address verification, 2 per transaction screening, 1 per address exposure request, and 0.5 per exposure-paths page. Put them behind an IF node or a filtered branch rather than calling them on every item in a loop.

### KYT
Transaction monitoring and source-of-funds checks against your own rules. These operations call the same dedicated AML API host (`https://aml.cryptoapis.io`, configurable via the credential's `AML API URL` field) as the AML resource above, and are billed in AML checks. See the [KYT reference](https://developers.cryptoapis.io/v-2.2024-12-12-175/RESTapis/kyt/kyt-overview) for the full concepts and flows.

| Operation | Cost |
|---|---|
| List Risk Categories | Free (0 AML checks) |
| Check Transfer | 2 AML checks per call |
| Get Transfer | Free (0 AML checks) |
| List Transfers | Free (0 AML checks) |
| Delete Customer Data | Free (0 AML checks) |
| Get Customer | Free (0 AML checks) |
| List Customers | Free (0 AML checks) |
| Get Source of Funds | 5 AML checks per call |
| Get Source of Funds Result | Free (0 AML checks) |
| List Rules | Free (0 AML checks) |
| Create Rule | Free (0 AML checks) |
| Update Rule | Free (0 AML checks) |
| Delete Rule | Free (0 AML checks) |
| Check Withdrawal Attempt | 2 AML checks per call |
| Get Withdrawal Attempt | Free (0 AML checks) |
| List Withdrawal Attempts | Free (0 AML checks) |
| List Alerts | Free (0 AML checks) |
| Get Alert | Free (0 AML checks) |
| Update Alert | Free (0 AML checks) |
| Create Webhook | Free (0 AML checks) |
| Get Webhook | Free (0 AML checks) |
| Update Webhook | Free (0 AML checks) |
| Delete Webhook | Free (0 AML checks) |

**Source-of-funds polling flow**: **Get Source of Funds** starts a trace and returns a `referenceId` right away, with `complete: false` while the trace is still running. Poll **Get Source of Funds Result** with that `referenceId` (for example from a Wait node in a loop) until the response's `complete` field is `true`, then read the `incoming`/`outgoing` breakdown.

The delete operations (**Delete Customer Data**, **Delete Rule**, **Delete Webhook**) cannot be undone.

### Address Latest
Query current balances and recent transactions (last 14 days) across EVM, UTXO, Solana, XRP, and Kaspa blockchains.

### Address History
Full transaction history for synced addresses. Requires address sync first. Supports EVM and UTXO blockchains.

### Block Data
Get block details by height or hash, list transactions within blocks, and retrieve latest mined blocks for EVM, UTXO, and XRP.

### Blockchain Fee
Fee recommendations and gas estimation for EVM (including EIP-1559), UTXO smart fee estimation, XRP fee recommendations, Tezos fee estimates for native XTZ / FA1.2 / FA2 transfers, and Solana compute-unit estimates for native, SPL token, and program-invocation transactions.

### Transaction Data
Transaction details, internal transactions, token transfers, and event logs across EVM, UTXO, Solana, XRP, and Kaspa.

### Market Data
Asset details, exchange rates, and supported asset metadata (crypto and fiat).

### Contract
Token details by contract address for EVM (Ethereum, BSC, Ethereum Classic) and Solana.

### HD Wallet
HD wallet management (sync, list, activate, delete), address derivation, balance queries, and transaction preparation for EVM, UTXO, and XRP.

### Prepare Transaction
Build unsigned transactions across six chain families: EVM (native coin, ERC-20, ERC-721), Tezos (native XTZ, FA1.2, FA2), Solana (native SOL, SPL tokens), XRP, Kaspa, and UTXO. Kaspa and UTXO support multiple outputs in one transaction.

### Simulate
Dry-run Ethereum transactions to preview outcomes without broadcasting.

### Broadcast
Broadcast signed transactions to any supported blockchain network.

### Blockchain Event
Create and manage webhook subscriptions for blockchain events (confirmed/unconfirmed transactions, new blocks, etc.).

### Utility
Address validation, raw transaction decoding, address derivation from xPub, Bitcoin Cash address conversion, and XRP X-Address encode/decode.

## AI Agent Integration

### Using as an AI Tool (usableAsTool)

The main **Crypto APIs** node has `usableAsTool: true`, so it can be used directly as a tool by n8n's AI Agent node — just connect it to an AI Agent and it will expose its operations as tool calls.

### MCP Client Tool

You can also use n8n's built-in **MCP Client Tool** node to connect to the hosted Crypto APIs MCP server at `https://ai.cryptoapis.io/mcp` or a [self-hosted instance](https://github.com/CryptoAPIs-io/cryptoapis-mcp-hub). This gives AI agents access to 50+ blockchain tools via MCP.

## Supported Blockchains & Networks

### EVM

| Blockchain | Mainnet | Testnet |
|------------|---------|---------|
| Ethereum | mainnet | sepolia |
| Ethereum Classic | mainnet | mordor |
| Binance Smart Chain | mainnet | testnet |
| Polygon | mainnet | amoy |
| Avalanche (C-Chain) | mainnet | fuji |
| Tron | mainnet | nile |
| Arbitrum | mainnet | sepolia |
| Base | mainnet | sepolia |
| Optimism | mainnet | sepolia |

### UTXO

| Blockchain | Mainnet | Testnet |
|------------|---------|---------|
| Bitcoin | mainnet | testnet |
| Bitcoin Cash | mainnet | testnet |
| Litecoin | mainnet | testnet |
| Dogecoin | mainnet | testnet |
| Dash | mainnet | testnet |
| Zcash | mainnet | testnet |

### Other

| Blockchain | Mainnet | Testnet |
|------------|---------|---------|
| XRP (Ripple) | mainnet | testnet |
| Solana | mainnet | devnet |
| Kaspa | mainnet | — |

## Development

```bash
npm install
npm run build       # Compiles to dist/
npm run dev         # Watch mode
npm run lint        # Type check + ESLint (n8n node rules)
npm run typecheck   # Type check only
npm test            # Run the unit tests
```

To check the package against n8n's own verification gate:

```bash
npx @n8n/scan-community-package @cryptoapis-io/n8n-nodes-cryptoapis
```

### Local testing

```bash
# Install in local n8n
cd ~/.n8n
npm install /path/to/cryptoapis-n8n-nodes
# Then restart n8n
```

### Changelog

`CHANGELOG.md`'s entries up to v0.3.0 were backfilled by hand from the
published GitHub releases; every release since then is generated by
`auto-changelog` (see CLAUDE.md "Release"), which lists only the commits
after the latest tag, deduplicated and with hosting-generated PR merge
commits excluded, leaving
the backfilled entries untouched. Verify it before a release:

```bash
git fetch https://github.com/CryptoAPIs-io/cryptoapis-n8n-nodes.git 'refs/tags/*:refs/tags/*'
npm run changelog:check
```

`changelog:check` is a dry run — it never writes `CHANGELOG.md`, bumps the
version, or touches any tag. This flow has so far only been verified by dry
run: the full round-trip on the joined history (release, tag, npm publish,
GitHub release) is verified on the next functional n8n-nodes release, not by
a docs-only version.

## License

[MIT](LICENSE)
