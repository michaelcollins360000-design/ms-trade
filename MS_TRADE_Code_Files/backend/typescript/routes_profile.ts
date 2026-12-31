import { Router } from "express";
import { database } from "../database";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/me", authenticate, async (req: AuthRequest, res) => {
  try {
    const result = await database.query(
      `SELECT id, full_name, email, created_at
       FROM users
       WHERE id = $1`,
      [req.userId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    return res.json({
      success: true,
      user: result.rows[0]
    });

  } catch {
    return res.status(500).json({
      success: false,
      message: "Could not load customer profile"
    });
  }
});

export default router;
