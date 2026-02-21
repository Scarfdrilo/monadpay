// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title MonadPay
 * @notice Minimal payment contract for link-based crypto payments
 * @dev Supports both native MON and ERC20 token payments
 */
contract MonadPay {
    using SafeERC20 for IERC20;

    /// @notice Emitted when a payment is received
    event PaymentReceived(
        address indexed from,
        address indexed to,
        address token,
        uint256 amount,
        string label,
        uint256 timestamp
    );

    /**
     * @notice Pay with ERC20 tokens
     * @param to Recipient address
     * @param token ERC20 token address
     * @param amount Amount to transfer (in token decimals)
     * @param label Payment description/label
     */
    function pay(
        address to,
        address token,
        uint256 amount,
        string calldata label
    ) external {
        require(to != address(0), "Invalid recipient");
        require(amount > 0, "Amount must be > 0");

        // Transfer tokens from sender to recipient
        IERC20(token).safeTransferFrom(msg.sender, to, amount);

        // Emit receipt event
        emit PaymentReceived(
            msg.sender,
            to,
            token,
            amount,
            label,
            block.timestamp
        );
    }

    /**
     * @notice Pay with native MON
     * @param to Recipient address
     * @param label Payment description/label
     */
    function payNative(
        address payable to,
        string calldata label
    ) external payable {
        require(to != address(0), "Invalid recipient");
        require(msg.value > 0, "Amount must be > 0");

        // Transfer native tokens
        (bool success, ) = to.call{value: msg.value}("");
        require(success, "Transfer failed");

        // Emit receipt event (address(0) indicates native token)
        emit PaymentReceived(
            msg.sender,
            to,
            address(0),
            msg.value,
            label,
            block.timestamp
        );
    }

    /**
     * @notice Get payment receipt by querying past events
     * @dev Events can be queried off-chain using the PaymentReceived event
     */
}
