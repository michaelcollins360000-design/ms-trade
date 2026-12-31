const pool = require("../config/db");

exports.createPayment = async (req, res) => {
  try {
    const { amount, currency, method, idempotency_key } = req.body;

    const value = Number(amount);

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      !["NGN", "USD"].includes(currency) ||
      !["bank_transfer", "local_card", "international_card"].includes(method) ||
      typeof idempotency_key !== "string" ||
      idempotency_key.length < 16 ||
      idempotency_key.length > 100
    ) {
      return res.status(400).json({
        message: "Invalid payment request"
      });
    }

    const result = await pool.query(
      `INSERT INTO payment_intents
       (user_id, amount, currency, method,
        provider, idempotency_key)
       VALUES ($1, $2, $3, $4, 'sandbox', $5)
       ON CONFLICT (user_id, idempotency_key)
       DO NOTHING
       RETURNING id, amount, currency, method, status`,
      [
        req.user.id,
        value,
        currency,
        method,
        idempotency_key
      ]
    );

    if (!result.rows.length) {
      const existing = await pool.query(
        `SELECT id, amount, currency, method, status
         FROM payment_intents
         WHERE user_id = $1 AND idempotency_key = $2`,
        [req.user.id, idempotency_key]
      );

      return res.status(200).json({
        message: "Existing payment request",
        payment: existing.rows[0]
      });
    }

    res.status(201).json({
      message: "Sandbox payment request created",
      payment: result.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Payment request failed"
    });
  }
};

const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const payment = require("../controllers/paymentController");

router.post("/create", auth, payment.createPayment);

module.exports = router;
app.use("/api/payments", require("./routes/paymentRoutes"));
