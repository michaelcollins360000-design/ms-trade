import { Router } from "express";
import { database } from "../database";
import {
  authenticate,
  AuthRequest
} from "../middleware/auth";

const router = Router();

router.get(
  "/",
  authenticate,
  async (req: AuthRequest, res) => {
    try {
      const result = await database.query(
        `SELECT reference, transaction_type,
                currency, amount, status, created_at
         FROM transactions
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT 50`,
        [req.userId]
      );

      return res.json({
        success: true,
        transactions: result.rows
      });

    } catch {
      return res.status(500).json({
        success: false,
        message: "Unable to retrieve transactions"
      });
    }
  }
);

export default router;
