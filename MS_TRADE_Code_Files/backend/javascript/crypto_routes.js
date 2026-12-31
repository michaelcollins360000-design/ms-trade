const pool = require("../config/db");

exports.getAssets = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, symbol, name
       FROM crypto_assets
       WHERE active = TRUE
       ORDER BY name`
    );

    res.json({
      success: true,
      assets: result.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to load cryptocurrencies"
    });
  }
};

exports.getQuotes = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.symbol, a.name,
              q.currency, q.buy_rate,
              q.sell_rate, q.source,
              q.quoted_at, q.expires_at
       FROM crypto_quotes q
       JOIN crypto_assets a ON a.id = q.asset_id
       WHERE a.active = TRUE
       AND q.expires_at > NOW()
       AND q.id = (
         SELECT q2.id
         FROM crypto_quotes q2
         WHERE q2.asset_id = q.asset_id
         AND q2.currency = q.currency
         ORDER BY q2.quoted_at DESC
         LIMIT 1
       )
       ORDER BY a.name`
    );

    res.json({
      success: true,
      currency: "NGN",
      quotes: result.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to load crypto quotes"
    });
  }
};

const express = require("express");
const router = express.Router();

const crypto = require("../controllers/cryptoController");

router.get("/assets", crypto.getAssets);
router.get("/quotes", crypto.getQuotes);

module.exports = router;
app.use("/api/crypto", require("./routes/cryptoRoutes"));
