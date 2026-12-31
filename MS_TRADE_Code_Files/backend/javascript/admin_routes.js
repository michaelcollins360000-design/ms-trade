const pool = require("../config/db");

const allowedRoles = [
  "super_admin",
  "finance_admin",
  "operations",
  "support",
  "viewer"
];

module.exports = (roles = allowedRoles) =>
  async (req, res, next) => {
    try {
      const result = await pool.query(
        "SELECT role FROM users WHERE id = $1",
        [req.user.id]
      );

      if (!result.rows.length) {
        return res.status(401).json({
          message: "Account not found"
        });
      }

      const role = result.rows[0].role;

      if (!roles.includes(role)) {
        return res.status(403).json({
          message: "You are not authorized"
        });
      }

      req.adminRole = role;
      next();
    } catch (error) {
      console.error(error);
      res.status(500).json({
        message: "Authorization failed"
      });
    }
  };

const pool = require("../config/db");

exports.getOverview = async (req, res) => {
  try {
    const [users, wallets, bundles, giftCards] =
      await Promise.all([
        pool.query(
          "SELECT COUNT(*) AS total FROM users"
        ),
        pool.query(
          "SELECT currency, SUM(balance) AS total FROM wallets GROUP BY currency"
        ),
        pool.query(
          "SELECT COUNT(*) AS total FROM data_bundles WHERE active = TRUE"
        ),
        pool.query(
          "SELECT COUNT(*) AS total FROM gift_card_submissions WHERE status = 'pending_review'"
        )
      ]);

    res.json({
      success: true,
      dashboard: {
        customers: users.rows[0].total,
        walletBalances: wallets.rows,
        activeDataBundles: bundles.rows[0].total,
        pendingGiftCards: giftCards.rows[0].total
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Dashboard information unavailable"
    });
  }
};

const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");
const controller = require("../controllers/adminController");

router.get(
  "/overview",
  auth,
  admin(),
  controller.getOverview
);

module.exports = router;
app.use("/api/admin", require("./routes/adminRoutes"));
