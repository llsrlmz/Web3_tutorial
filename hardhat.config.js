require("@nomicfoundation/hardhat-toolbox");
// require("dotenv").config();
require("@chainlink/env-enc").config();
// require("./tasks/deploy-fundme.js");
// require("./tasks/interact-fundme.js");
require("./tasks")  // 自动会找目录下 index.js 里的 exports
require("hardhat-deploy");
require("@nomicfoundation/hardhat-ethers");
require("hardhat-deploy");
require("hardhat-deploy-ethers");

const SEPOLIA_URL = process.env.SEPOLIA_URL
const PRIVATE_KEY = process.env.PRIVATE_KEY
const PRIVATE_KEY_1 = process.env.PRIVATE_KEY_1
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY


/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  // defaultNetwork: "hardhat",
  // solidity: "0.8.30",  // 原配置
  solidity: {
    compilers: [
      // {
      //   version: "0.8.30",  // 你的合约需要的版本
      // },
      // 如果项目里还有别的版本的合约，可以在这里继续加
      { version: "0.8.28" }
    ]
  },
  networks: {
    sepolia: {
      url: SEPOLIA_URL,  // 服务提供商：Alchemy, Infura, Quiknode, etc.
      accounts: [PRIVATE_KEY, PRIVATE_KEY_1],
      chainId: 11155111,  // Sepolia的chainId
    }
  },
  mocha: {
    timeout: 500000,
  },
  etherscan: {
    apiKey: ETHERSCAN_API_KEY
  },
  namedAccounts: {
    firstAccount: {
      default: 0,  // 默认使用第一个账户作为部署者
      // 11155111: 0,  // Sepolia的chainId
    },
    secondAccount: {
      default: 1,  // 第二个账户作为用户1
      // 11155111: 1,  // Sepolia的chainId
    }
  },
  gasReporter: {
    enabled: true,  // 是否开启gas报告
    // outputFile: "gas-report.txt",
    // noColors: true,
    // currency: "USD",
    // coinmarketcap: process.env.COINMARKETCAP_API_KEY,
  }
};
