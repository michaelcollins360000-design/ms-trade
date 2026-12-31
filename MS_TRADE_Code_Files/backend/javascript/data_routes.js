const pool = require("../config/db");

exports.getBundles = async (req, res) => {
  try {
    const { network } = req.query;

    const result = await pool.query(
      `SELECT id, network, category,
              data_size, validity, price
       FROM data_bundles
       WHERE active = TRUE
       AND ($1::text IS NULL OR network = $1)
       ORDER BY network, price ASC`,
      [network ? network.toUpperCase() : null]
    );

    res.json({
      success: true,
      currency: "NGN",
      total: result.rowCount,
      bundles: result.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to load data bundles"
    });
  }
};

const express = require("express");
const router = express.Router();

const dataController =
  require("../controllers/dataController");

router.get("/bundles", dataController.getBundles);

module.exports = router;
app.use("/api/data", require("./routes/dataRoutes"));
