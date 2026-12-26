require('dotenv').config()
require('@nomicfoundation/hardhat-ethers')
require('@nomicfoundation/hardhat-verify')
const {SEPOLIA_RPC_URL, DEPLOYER_PRIVATE_KEY, ETHERSCAN_API_KEY} = process.env
module.exports = {
  solidity: '0.8.28',
  networks: {
    localhost: {url:'http://127.0.0.1:8545',chainId:31337},
    ...(SEPOLIA_RPC_URL && DEPLOYER_PRIVATE_KEY ? {
      sepolia:{url:SEPOLIA_RPC_URL,chainId:11155111,accounts:[DEPLOYER_PRIVATE_KEY]}
    } : {})
  },
  etherscan: {apiKey:ETHERSCAN_API_KEY || ''}
}
