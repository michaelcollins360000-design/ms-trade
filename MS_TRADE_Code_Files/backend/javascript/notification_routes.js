const pool = require("../config/db");

async function createNotification({
  userId,
  title,
  message,
  type,
  channel = "in_app"
}) {
  const result = await pool.query(
    `INSERT INTO notifications
     (user_id, title, message, type, channel)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, title, message, type, channel]
  );

  return result.rows[0];
}

async function getNotifications(userId) {
  const result = await pool.query(
    `SELECT id, title, message, type,
            channel, is_read, created_at
     FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  );

  return result.rows;
}

module.exports = {
  createNotification,
  getNotifications
};

const notificationService =
  require("../services/notificationService");

exports.getNotifications = async (req, res) => {
  try {
    const notifications =
      await notificationService.getNotifications(
        req.user.id
      );

    res.json({
      success: true,
      notifications
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to load notifications"
    });
  }
};

exports.markRead = async (req, res) => {
  try {
    const result = await require("../config/db").query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({
      message: "Unable to update notification"
    });
  }
};

const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const controller =
  require("../controllers/notificationController");

router.get("/", auth, controller.getNotifications);
router.patch("/:id/read", auth, controller.markRead);

module.exports = router;
app.use(
  "/api/notifications",
  require("./routes/notificationRoutes")
);
