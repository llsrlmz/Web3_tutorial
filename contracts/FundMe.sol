// SPDX-License-Identifier: UNLICENSED
// pragma solidity ^0.8.30;
pragma solidity ^0.8.28;

// npm install @chainlink/contracts
// 删除：npm uninstall @chainlink/contracts
// dev：npm install @chainlink/contracts --save-dev
import {AggregatorV3Interface} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

/*
    1. 创建一个收款函数
    2. 记录投资人并且查看
    3. 在锁定期内，达到目标值，生产商可以提款
    4. 在锁定期内，没有达到目标值，投资人可以退款
*/

contract FundMe {

    // AggregatorV3Interface internal dataFeed;
    AggregatorV3Interface public dataFeed;

    mapping(address => uint256) public fundersToAmount;

    uint256 constant MINIMUM_VALUE = 100 * 10 ** 18;  // wei

    uint256 constant TARGET = 1000 * 10 ** 18;

    address public owner;

    uint256 deploymentTimestamp;
    uint256 lockTime;

    address erc20Addr;

    bool public getFundSuccess;

    event FundWithdrawByOwner(uint256);

    event RefundByFunder(address, uint256);

    /**
     * Network: Sepolia
     * Aggregator: BTC/USD
     * Address: 0x1b44F3514812d835EB1BDB0acB33d3fA3351Ee43
     */
    constructor(uint256 _lockTime, address dataFeedAddr) {
        dataFeed = AggregatorV3Interface(
            dataFeedAddr
            // 0x694AA1769357215DE4FAC081bf1f309aDC325306  // ETH/USD
            // 0x1b44F3514812d835EB1BDB0acB33d3fA3351Ee43
        );
        owner = msg.sender;
        deploymentTimestamp = block.timestamp;
        lockTime = _lockTime;
    }

    // 收款 & 记录
    function fund() external payable {
        require(convertEthToUsd(msg.value) >= MINIMUM_VALUE, "Send more ETH");
        // fundersToAmount[msg.sender] = fundersToAmount[msg.sender] + msg.value;
        require(block.timestamp < deploymentTimestamp + lockTime, "window is closed");
        fundersToAmount[msg.sender] = msg.value;
        // fundersToAmount[msg.sender] += msg.value;
    }

    /**
     * Returns the latest answer.
     */
    function getChainlinkDataFeedLatestAnswer() public view returns (int) {
        // prettier-ignore
        (
            /* uint80 roundId */,
            int256 answer,
            /*uint256 startedAt*/,
            /*uint256 updatedAt*/,
            /*uint80 answeredInRound*/
        ) = dataFeed.latestRoundData();
        return answer;
    }
    
    function convertEthToUsd(uint256 ethAmount) internal view returns(uint256) {
        /*
            ETH/USD  precision = 10 ** 8
            X/ETH  precisoin = 10 ** 18
        */
        // 342883000000
        uint256 ethPrice = uint256(getChainlinkDataFeedLatestAnswer());  
        return ethAmount * ethPrice / (10 ** 8);
    }

    // function test() public payable returns(uint256)  {
    //     return msg.value;
    // }

    function transferOnwership(address newOwner) public onlyOwner {
        // require(msg.sender == owner, "this function cna only be called by owner");
        owner = newOwner;
    }

    // 在锁定期内，达到目标值，生产商可以提款
    function getFund() external windowClose onlyOwner {
        require(convertEthToUsd(address(this).balance) >= TARGET, "Target is not reached");
        // require(block.timestamp >= deploymentTimestamp + lockTime, "window is not closed");
        /*
            transfer: transfer ETH and revert if tx failed
                payable(msg.sender).transfer(address(this).balance);
            send: transfer ETH return false if failed
                bool success = payable(msg.sender).send(address(this).balance);
                require(success, "tx failed")
            call[官方推荐]: transfer ETH with data return value of function and bool
                1. 
                    addr.call("fund")

                2. bool success;
                   (success, ) = payable(msg.sender).call{value: address(this).balance}("");
        */
        bool success;
        uint256 balance = address(this).balance;
        (success, ) = payable(msg.sender).call{value: balance}("");
        require(success, "transfer tx failed");
        fundersToAmount[msg.sender] = 0;
        getFundSuccess = true;  // falg
        // emit event
        emit FundWithdrawByOwner(balance);
    }

    function refund() external windowClose {
        require(convertEthToUsd(address(this).balance) < TARGET, "Target is reached");
        uint256 amount = fundersToAmount[msg.sender];
        require(amount != 0, "there is no fund for you");
        fundersToAmount[msg.sender] = 0;
         bool success;
        (success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "transfer tx failed");
        emit RefundByFunder(msg.sender, amount);
    }

    function setFunderTOAmount(address funder, uint256 amountToUpdate) external {
        require(msg.sender == erc20Addr, "you do not have permission to call this function");
        fundersToAmount[funder] = amountToUpdate;
    }

    function setErc20Addr(address _erc20Addr) public onlyOwner {
        erc20Addr = _erc20Addr;
    }

    modifier windowClose() {
        require(block.timestamp >= deploymentTimestamp + lockTime, "window is not closed");
        _;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "this function can only be called by owner");
        _;
    }

}