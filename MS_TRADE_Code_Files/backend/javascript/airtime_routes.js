const pool = require("../config/db");

const networks = ["MTN", "GLO", "AIRTEL", "T2", "VITEL"];

exports.buyAirtime = async (req, res) => {
  try {
    const { network, phone_number, amount } = req.body;

    const selectedNetwork = String(network || "").toUpperCase();
    const value = Number(amount);

    if (!networks.includes(selectedNetwork)) {
      return res.status(400).json({
        message: "Unsupported network"
      });
    }

    if (!/^\d{10,15}$/.test(String(phone_number || ""))) {
      return res.status(400).json({
        message: "Invalid phone number"
      });
    }

    if (!Number.isFinite(value) || value < 50 || value > 50000) {
      return res.status(400).json({
        message: "Invalid airtime amount"
      });
    }

    return res.status(202).json({
      message: "Request validated. Awaiting provider integration.",
      network: selectedNetwork,
      phone_number,
      amount: value,
      currency: "NGN",
      status: "not_submitted"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Airtime request failed"
    });
  }
};

const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const airtime = require("../controllers/airtimeController");

router.post("/buy", auth, airtime.buyAirtime);

module.exports = router;
app.use("/api/airtime", require("./routes/airtimeRoutes"));
