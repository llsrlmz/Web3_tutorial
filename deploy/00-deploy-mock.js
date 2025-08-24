const {DECIMAL, INITIAL_ANSWER, developementChains} = require("../helper-hardhat-config");

module.exports = async({getNamedAccounts, deployments}) => { 

    if (developementChains.includes(network.name)) {
        const { firstAccount } = await getNamedAccounts();
        const { deploy } = deployments;

        await deploy("MockV3Aggregator", {
            from: firstAccount,
            args: [DECIMAL, INITIAL_ANSWER], // 构造函数的参数
            log: true, // 打印日志
        })
    } else {
        console.log("environment is not local, mock contract development is skipped..");
    }

}

module.exports.tags = ["all", "mock"] // 给这个部署文件加上标签，方便后续执行