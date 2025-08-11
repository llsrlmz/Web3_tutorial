// import ethers
// create main function    
// execute main function

const { ethers } = require("hardhat")

async function main() {

    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);

    const network = await ethers.provider.getNetwork();
    console.log("当前网络 chainId:", network.chainId);
    console.log("当前网络 name:", network.name);

    // create factory : 负责对合约进行部署
    // await作用：执行完await后面的语句后，会暂停当前函数的执行，等待前面的异步操作完成，然后再继续执行。
    const fundMeFactory = await ethers.getContractFactory("FundMe")
    console.log("contract deploying...")
    // deploy contract from factory : 部署合约
    // 这个deploy 只会发送deploy这个操作，并不能保证合约部署成功，需要等到后续的交易确认后，才能确定合约部署成功。
    // 不保证合约已经写到了链上，区块链某个节点收到这个交易以后 它还需要进行验证 再广播给其他节点 其他节点再进行验证 
    // 大部分节点都验证成功通过后 这个交易才会被写入区块链(入块) 这些过程是不包括在deploy()里的
    const fundMe = await fundMeFactory.deploy(300)
    // const fundMe = await fundMeFactory.deploy(10, {
    //     gasPrice: ethers.parseUnits("10", "gwei"),
    //     gasLimit: 3000000
    // });
    // wait for deployment : 等待合约部署完成，下面这行执行完了 才是真正意义上的部署成功
    await fundMe.waitForDeployment()

    const [deployer2] = await ethers.getSigners();
    console.log("Deploying with account2:", deployer2.address);
    
    const network2 = await ethers.provider.getNetwork();
    console.log("当前网络 chainId2:", network2.chainId);
    console.log("当前网络 name2:", network2.name);

    console.log(`contract has been deployed successfully, contract address is ${fundMe.target}`);

    // verify fundme
    if (hre.network.config.chainId = 11155111 && process.env.ETHERSCAN_API_KEY) {
        console.log("Waiting for 5 confirmations...");
        await fundMe.deploymentTransaction().wait(5); // 等待5个区块确认
        verifyFundMe(fundMe.target, [300]);
    } else {
        console.log("verification skipped..");
    }

    // init 2 accounts
    const [firstAccount, secondAccount] = await ethers.getSigners();
    // fund contract with firt account
    const funTx = await fundMe.fund({ value: ethers.parseEther("0.5") });
    await funTx.wait();

    // check balance of contract
    const balanceOfContract = await ethers.provider.getBalance(fundMe.target);
    console.log(`Balance of contract is: ${balanceOfContract}, formatted: ${ethers.formatEther(balanceOfContract)} ETH`);
        
    // fund contract with second account
    const funTxWithSecondAccount = await fundMe.connect(secondAccount).fund({ value: ethers.parseEther("0.5") });
    await funTxWithSecondAccount.wait();
    
    // check balance of contract
    const balanceOfContractWithSecondAccount = await ethers.provider.getBalance(fundMe.target);
    console.log(`Balance of contract is: ${balanceOfContractWithSecondAccount}, formatted: ${ethers.formatEther(balanceOfContractWithSecondAccount)} ETH`);

    // check mapping fundersToAmcount
    const firstAccountBalanceInFundMe = await fundMe.fundersToAmount(firstAccount.address)
    const secondAccountBalanceInFundMe = await fundMe.fundersToAmount(secondAccount.address)

    console.log(`Balance of first account ${firstAccount.address} is ${firstAccountBalanceInFundMe}, formatted: ${ethers.formatEther(firstAccountBalanceInFundMe)} ETH`);
    console.log(`Balance of second account ${secondAccount.address} is ${secondAccountBalanceInFundMe}, formatted: ${ethers.formatEther(secondAccountBalanceInFundMe)} ETH`);

}

async function verifyFundMe(fundMeAddr, args) {
    // 如果需要验证合约，可以使用下面的代码
    // await hre.run("verify:verify", {
    //     address: fundMeAddr,
    //     constructorArguments: args
    // });
}

main().then().catch((error) => {
    console.error("部署失败：", error);
    process.exit(1) // 退出进程，1表示有错误发生
})

// 执行：npx hardhat run scripts/deployFundMe.js --network sepolia