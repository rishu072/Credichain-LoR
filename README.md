# Letterdesk | Letter of Recommendation DApp

Open the extracted LoR folder in VS Code. Use Terminal > New Terminal in the folder containing package.json. Commands below use Windows PowerShell. Install Node.js 22 LTS (22.12+), npm and the MetaMask browser extension. Use a separate test browser profile. Internet is required for dependencies and the first Solidity compiler download.

## 1. Install and check

    node -v
    npm.cmd install
    npm.cmd run compile
    npm.cmd test
    npm.cmd run build

Five Hardhat tests cover registration, invalid input and IDs, owner controls, request order, approval, revocation and self-approval. Resolve any errors before deployment. No .env needed locally.

## 2. Local demo

Terminal A, keep running

    npm.cmd run chain

Terminal B in the same folder

    npm.cmd run deploy:local
    npm.cmd run dev

Open the localhost URL printed by Vite in the MetaMask browser. Add a custom network named Hardhat Local with RPC http://127.0.0.1:8545, chain ID 31337 and symbol ETH. Import the first three development accounts from Terminal A into the isolated test profile using their individual private keys. Hardhat keys are publicly known. Never fund them on public networks or use them for Sepolia.

Select Hardhat Local. Connect the three accounts to the site and select the active account in MetaMask. Reconnect after switching. If the chain restarts, deploy again and refresh the page. Local records disappear on restart.

## 3. Demonstrate the workflow

1. Account 0 deployed the contract and owns it. Connect it and paste account 2's public wallet address under Faculty access. Click Authorize and confirm in MetaMask.
2. Switch to account 1. Register a fictional student (Maya Singh, B.Tech, maya@example.org). Confirm and note the assigned ID. IDs start at 1.
3. Load that ID and click Request recommendation. Confirm and wait for Pending.
4. Switch to account 2. Connect, enter the same ID, click View details, then Approve recommendation and confirm.
5. Switch back to the student. View my record should show Approved and the faculty address. Refresh roles after changes and look up the ID again to see new status.
6. Account 0 can revoke account 2 using its address. Prior approvals remain valid. Revocation prevents future approvals.

Each wallet registers itself once and can request one recommendation. Anyone can read records. Only authorized faculty can approve pending requests from other wallets. The owner must explicitly authorize itself to approve. The demo records status only. It does not store a letter file or validate academic identities. Never submit real personal data or confidential material.

## 4. Sepolia deployment

Create three fresh test-only accounts for the owner, student and faculty. Select Ethereum Sepolia (chain ID 11155111) in MetaMask. Each sender needs test ETH for gas. Use https://www.alchemy.com/faucets/ethereum-sepolia or another Sepolia faucet.

Create an Ethereum Sepolia app at https://www.alchemy.com/ and copy its HTTPS endpoint. Stop Vite with Ctrl+C. From the project root, once only, run

    Copy-Item .env.example .env

Edit .env in VS Code. Replace placeholders, save and keep this file private.

    SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
    DEPLOYER_PRIVATE_KEY=0xYOUR_64_HEX_DIGITS
    ETHERSCAN_API_KEY=

Use only the fresh test owner's individual private key with one 0x prefix. Never use a seed phrase. Student and faculty keys stay in MetaMask. Never share .env, add secrets to web/, prefix secrets with VITE_, or take screenshots of keys. Leave the last entry empty unless verifying.

    npm.cmd run deploy:sepolia
    npm.cmd run dev

The deployer is the owner. Connect that same wallet on Sepolia and repeat section 3 with your Sepolia accounts. Each deployment creates a fresh contract and replaces that network's entry in web/networks.json. Back up the previous entry before redeployment. This JSON contains the public address, ABI, owner, transaction hash and explorer link. No manual frontend configuration is needed. Build again after deploying if serving web/dist.

## 5. Submission

Open the printed https://sepolia.etherscan.io/address/ link with your actual contract address appended, or use Contract on Etherscan in the app. Submit the full link or a screenshot showing the network, address and creation transaction. Capture the approved demo record if requested. For optional source verification, enter your Etherscan API key in .env, wait for indexing and replace ADDRESS below with the deployed 0x address.

    npm.cmd run verify -- ADDRESS

Share only the project source with web/networks.json and your evidence. Exclude .env, node_modules, cache, artifacts and web/dist. Do not zip your entire working folder with credentials inside.

## Troubleshooting

- Network sepolia doesn't exist means the two mandatory root .env values were not loaded. Check for a hidden .txt extension.
- Missing contract means the selected chain has no deployed code at the saved address. Check the wallet network and deployment output.
- If a button is missing, check the active account, faculty authorization and current status. Refresh and load the ID again.
- If npm or the compiler cannot download, check internet and registry access. If a transaction fails, confirm the sender has test ETH and check Etherscan before retrying.

