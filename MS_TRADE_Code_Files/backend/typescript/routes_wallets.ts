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
        `SELECT currency, balance
         FROM wallets
         WHERE user_id = $1
         ORDER BY currency`,
        [req.userId]
      );

      return res.json({
        success: true,
        wallets: result.rows
      });

    } catch {
      return res.status(500).json({
        success: false,
        message: "Unable to retrieve wallets"
      });
    }
  }
);

export default router;
