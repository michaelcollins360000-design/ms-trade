import { Router } from "express";
import { database } from "../database";
import {
  authenticate,
  AuthRequest
} from "../middleware/auth";

const router = Router();

// Get customer notifications
router.get(
  "/",
  authenticate,
  async (req: AuthRequest, res) => {
    try {
      const result = await database.query(
        `SELECT id, title, message,
                notification_type, is_read, created_at
         FROM notifications
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT 50`,
        [req.userId]
      );

      return res.json({
        success: true,
        notifications: result.rows
      });

    } catch {
      return res.status(500).json({
        success: false,
        message: "Unable to load notifications"
      });
    }
  }
);

// Mark notification as read
router.patch(
  "/:id/read",
  authenticate,
  async (req: AuthRequest, res) => {
    try {
      const result = await database.query(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [req.params.id, req.userId]
      );

      if (!result.rowCount) {
        return res.status(404).json({
          success: false,
          message: "Notification not found"
        });
      }

      return res.json({
        success: true,
        message: "Notification marked as read"
      });

    } catch {
      return res.status(500).json({
        success: false,
        message: "Unable to update notification"
      });
    }
  }
);

export default router;
