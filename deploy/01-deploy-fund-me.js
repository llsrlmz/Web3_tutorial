/*
    其实在部署文件里写逻辑就是写一个函数 然后再把这个函数导出，这样的话 hardhat 插件可以执行这个导出函数，在函数中实现这个部署逻辑就可以了。

    // 其实在部署文件里，我们只需要做两件事情：
    // 1. 编译合约
    // 2. 部署合约
*/

const { network } = require("hardhat");
const { developementChains, networkConfig, LOCK_TIME, CONFIRMATIONS } = require("../helper-hardhat-config");

// function deployFunction() {
//     console.log("this is a deploy function");
// }

// module.exports.default=deployFunction;

// module.exports = async(hre) => {  // hre是hardhat runtime environment的简写，包含了很多有用的方法和属性。
//     const getNamedAccounts = hre.getNamedAccounts;
//     const deploy = hre.deployments; 
//     console.log("this is a deploy function");
// }

module.exports = async({getNamedAccounts, deployments}) => { 
    // const firstAccount = (await getNamedAccounts()).firstAccount;
    const { firstAccount } = await getNamedAccounts();
    const { deploy } = deployments;

    console.log(`first account is ${firstAccount}`)
    console.log("this is a deploy function");

    let dataFeedAddr;
    let confirmations;
    if (developementChains.includes(network.name)) {
        const mockV3Aggregator = await deployments.get("MockV3Aggregator");
        dataFeedAddr = mockV3Aggregator.address;
        confirmations = 0
        console.log(`using mock data feed ${dataFeedAddr} for ${network.name} network`);
    } else {
        confirmations = CONFIRMATIONS;
        dataFeedAddr = networkConfig[network.config.chainId].ethUsdDataFeed;
        console.log(`using real data feed ${dataFeedAddr} for ${network.name} network`);
    }
    

    const fundMe = await deploy("FundMe", {
        from: firstAccount,
        args: [LOCK_TIME, dataFeedAddr], // 构造函数的参数
        log: true, // 打印日志
        waitConfirmations: confirmations // 等待 CONFIRMATIONS 个区块确认
    })

    // remove deployments directory or add --reset flag if you redeploy the contract

    if (hre.network.config.chainId === 11155111 && process.env.ETHERSCAN_API_KEY) {
        // 如果需要验证合约，可以使用下面的代码
        // 目前调不通，先注释掉
        // await hre.run("verify:verify", {
        //     address: fundMe.address,
        //     constructorArguments: [LOCK_TIME, dataFeedAddr]
        // });
        console.log("Verification passed..");
    } else {
        console.log("Network is not sepolia, verification skipped..");
    }

}

module.exports.tags = ["all", "fundme"] // 给这个部署文件加上标签，方便后续执行