import { Router } from "express";
import { database } from "../database";

const router = Router();

// Connect this route to verified admin authentication
// before enabling it in a deployed application.

router.get("/overview", async (_req, res) => {
  try {
    const result = await database.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS customers,
        (SELECT COUNT(*) FROM transactions) AS transactions,
        (SELECT COUNT(*) FROM transactions
          WHERE status = 'pending') AS pending
    `);

    return res.json({
      success: true,
      overview: result.rows[0]
    });

  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load admin overview"
    });
  }
});

export default router;
