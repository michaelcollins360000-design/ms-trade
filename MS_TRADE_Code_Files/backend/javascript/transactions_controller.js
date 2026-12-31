const pool = require("../config/db");

exports.getTransactions = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT reference, type, amount, status, created_at
       FROM wallet_transactions wt
       JOIN wallets w ON w.id = wt.wallet_id
       WHERE w.user_id = $1
       ORDER BY wt.created_at DESC
       LIMIT 50`,
      [req.user.id]
    );

    res.json({
      message: "Transaction history retrieved",
      transactions: result.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to retrieve transactions"
    });
  }
};

const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const transaction = require("../controllers/transactionController");

router.get("/", auth, transaction.getTransactions);

module.exports = router;
app.use(
  "/api/transactions",
  require("./routes/transactionRoutes")
);
