const pool = require("../config/db");

async function createWallets(userId) {
  await pool.query(
    `INSERT INTO wallets (user_id, currency)
     VALUES ($1, 'NGN'), ($1, 'USD')
     ON CONFLICT (user_id, currency) DO NOTHING`,
    [userId]
  );
}

async function getWallets(userId) {
  const result = await pool.query(
    `SELECT currency, balance
     FROM wallets
     WHERE user_id = $1
     ORDER BY currency`,
    [userId]
  );

  return result.rows;
}

module.exports = { createWallets, getWallets };

const walletService = require("../services/walletService");

exports.getWallets = async (req, res) => {
  try {
    const wallets = await walletService.getWallets(req.user.id);

    res.json({
      message: "Wallets retrieved successfully",
      wallets
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not retrieve wallets" });
  }
};

const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ")
    ? header.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const wallet = require("../controllers/walletController");

router.get("/", auth, wallet.getWallets);

module.exports = router;
app.use("/api/wallets", require("./routes/walletRoutes"));
