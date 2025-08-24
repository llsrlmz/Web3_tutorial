const { ethers, deployments, getNamedAccounts } = require("hardhat");
const { assert, expect } = require("chai");
const helpers = require("@nomicfoundation/hardhat-network-helpers")
const { developementChains } = require("../../helper-hardhat-config")

// npx hardhat test
developementChains.includes(network.name)
    ? describe.skip
    :
    describe('test fundme contract', async function () {

        let fundMe;
        let firstAccount;

        // 每个it之前会执行beforeEach
        beforeEach(async function () {
            // deployments 可以跟踪所有的部署合约，并提供便利的方法来访问它们
            await deployments.fixture(["all"]);  // 部署所有带有 "all" 标签的合约
            firstAccount = (await getNamedAccounts()).firstAccount;
            const fundMeDeployment = await deployments.get("FundMe");
            fundMe = await ethers.getContractAt("FundMe", fundMeDeployment.address);
        });

        // test fund and getFund successfully
        it("fund and getFund  successfully", async function () {
            // marke sure target reached
            await fundMe.fund({ value: ethers.parseEther("0.5") });
            // make sure window closed
            await new Promise(resolve => setTimeout(resolve, 181 * 1000));
            // make sure we can get receipt
            const getFundTx = await fundMe.getFund();
            const getFundReceipt = await getFundTx.wait();  // 等待入块 wait for transaction to be mined
            expect(getFundReceipt)  // 这里只能保证 getFund 发送成功了，但不能保证已经完成上链了
                .to.be.emit(fundMe, "FundWithdrawByOwner")
                .withArgs(ethers.parseEther("0.5"));
        });

        // test fund and refund successfully
        if ("fund and refund successfully", async function () {
            // marke sure target reached
            await fundMe.fund({ value: ethers.parseEther("0.5") });
            // make sure window closed
            await new Promise(resolve => setTimeout(resolve, 181 * 1000));
            // make sure we can get receipt
            const refundTx = await fundMe.refund();
            const refundReceipt = await refundTx.wait();  // 等待入块 wait for transaction to be mined
            expect(refundReceipt)  // 这里只能保证 refund 发送成功了，但不能保证已经完成上链了
                .to.be.emit(fundMe, "FundWithdrawByOwner")
                .withArgs(firstAccount, ethers.parseEther("0.5"));

        });

    });