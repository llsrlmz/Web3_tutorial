const { task } = require("hardhat/config");

task("interact-fundme", "interact with FundMe contract")
    .addParam("addr", "fundme contract address")
    .setAction(async (taskArgs, hre) => {
        const fundMeFactory = await ethers.getContractFactory("FundMe");
        const fundMe = await fundMeFactory.attach(taskArgs.addr);
        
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
});

module.exports = {};