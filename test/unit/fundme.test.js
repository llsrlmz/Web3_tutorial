const { ethers, deployments, getNamedAccounts } = require("hardhat");
const { assert, expect } = require("chai");
const helpers = require("@nomicfoundation/hardhat-network-helpers")
const { developementChains } = require("../../helper-hardhat-config")

// npx hardhat test
!developementChains.includes(network.name)
    ? describe.skip
    :
    describe('test fundme contract', async function () {

        let fundMe;
        let fundMeSecondAccount;
        let firstAccount;
        let secondAccount;
        let mockV3Aggregator;

        // 每个it之前会执行beforeEach
        beforeEach(async function () {
            // deployments 可以跟踪所有的部署合约，并提供便利的方法来访问它们
            await deployments.fixture(["all"]);  // 部署所有带有 "all" 标签的合约
            firstAccount = (await getNamedAccounts()).firstAccount;
            secondAccount = (await getNamedAccounts()).secondAccount;
            const fundMeDeployment = await deployments.get("FundMe");
            mockV3Aggregator = await deployments.get("MockV3Aggregator");
            fundMe = await ethers.getContractAt("FundMe", fundMeDeployment.address);

            // const signer = await ethers.getSigner(secondAccount);
            // fundMeSecondAccount = await ethers.getContractAt("FundMe", fundMeDeployment.address, signer);

            fundMeSecondAccount = await ethers.getContract("FundMe", secondAccount);
        });

        it("test if the owner is msg.sender", async function () {
            // 有了 beforeEach，原本下面三行可以不需要了
            // const [firstAccount] = await ethers.getSigners();
            // const fundmeFactory = await ethers.getContractFactory("FundMe");
            // const fundme = await fundmeFactory.deploy(180);
            await fundMe.waitForDeployment();
            // assert.equal((await fundme.owner()), firstAccount.address);
            assert.equal((await fundMe.owner()), firstAccount);
        });


        it("test if the datafeed is assigned contractly", async function () {
            // 有了 beforeEach，原本下面几行可以不需要了
            // const fundMeFactory = await ethers.getContractFactory("FundMe");
            // const fundMe = await fundMeFactory.attach("0x4662f57499cb7344d6bb643ac779370af2560bfa");  // 替换为实际的合约地址
            // const fundMe = await fundmeFactory.deploy(180);
            await fundMe.waitForDeployment();
            assert.equal((await fundMe.dataFeed()), mockV3Aggregator.address);
        });


        // fund, getFund, reFund 
        // unit test for fund
        // window open, value greater then minimum value, funder balance
        it("window closed, value grater than minimum, fund failed", async function () {
            // make sure the window is closed
            await helpers.time.increase(200); // 增加时间到200秒
            await helpers.mine();   // 挖矿
            // value is greater than minimum value
            await expect(fundMe.fund({ value: ethers.parseEther("0.1") }))
                .to.be.revertedWith("window is closed")
        });

        it("window open, value is less than minimum, fund failed", async function () {
            await expect(fundMe.fund({ value: ethers.parseEther("0.01") }))
                .to.be.revertedWith("Send more ETH")
        });

        it("Window open, value is greater minimum, fund success", async function () {
            // value is greater than minimum value
            await fundMe.fund({ value: ethers.parseEther("0.1") })
            const balance = await fundMe.fundersToAmount(firstAccount);
            expect(balance).to.equal(ethers.parseEther("0.1"));
        });

        // unit test for getFund
        // onlyOwner, windowClose, target reached
        it("not onwer, window closed, target reached, getFund failed", async function () {
            // make sure the target is reached
            await fundMe.fund({ value: ethers.parseEther("1") })

            // make sure the window is closed
            await helpers.time.increase(200); // 增加时间到200秒
            await helpers.mine();

            await expect(fundMeSecondAccount.getFund())
                .to.be.revertedWith("this function can only be called by owner")

        });

        it("window open, target reached", async function () {
            await fundMe.fund({ value: ethers.parseEther("1") })
            await expect(fundMe.getFund())
                .to.be.revertedWith("window is not closed")

        });

        it("window closed, target not reached", async function () {
            await fundMe.fund({ value: ethers.parseEther("0.1") });
            // make sure the window is closed
            await helpers.time.increase(200); // 增加时间到200秒
            await helpers.mine();
            await expect(fundMe.getFund())
                .to.be.revertedWith("Target is not reached");
        });

        it("window closed, target reached, getFund success", async function () {
            await fundMe.fund({ value: ethers.parseEther("1") });
            // make sure the window is closed
            await helpers.time.increase(200); // 增加时间到200秒
            await helpers.mine();
            await expect(fundMe.getFund())
                .to.emit(fundMe, "FundWithdrawByOwner")
                .withArgs(ethers.parseEther("1"));
        });

        // refund
        // windowClosed, target not reached, funder has balance
        it("window open, target not reached, funder has balance, refund failed", async function () {
            // await helpers.time.increase(200); // 增加时间到200秒
            // await helpers.mine();
            await fundMe.fund({ value: ethers.parseEther("1") })
            await expect(fundMe.refund())
                .to.be.revertedWith("window is not closed");
        });

        it("window closed, target reach, funder has balance", async function () {
            await fundMe.fund({ value: ethers.parseEther("1") })
            await helpers.time.increase(200); // 增加时间到200秒
            await helpers.mine();
            await expect(fundMe.refund())
                .to.be.revertedWith("Target is reached");
        });

        it("window closed, target not reach, funder does not have balance", async function () {
            await fundMe.fund({ value: ethers.parseEther("0.1") })
            await helpers.time.increase(200); // 增加时间到200秒
            await helpers.mine();
            await expect(fundMeSecondAccount.refund())
                .to.be.revertedWith("there is no fund for you");
        });

        it("window closed, target not reach, funder has balance", async function () {
            await fundMe.fund({ value: ethers.parseEther("0.1") })
            await helpers.time.increase(200); // 增加时间到200秒
            await helpers.mine();
            await expect(fundMe.refund())
                .to.emit(fundMe, "RefundByFunder")
                .withArgs(firstAccount, ethers.parseEther("0.1"));
        });

    });