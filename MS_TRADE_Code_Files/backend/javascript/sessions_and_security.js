module.exports = loginLimiter;

const loginLimiter = require("../middleware/loginLimiter");

router.post("/login", loginLimiter, login);

const pool = require("../config/db");

async function recordSecurityEvent({
  userId,
  eventType,
  ipAddress,
  details = {}
}) {
  await pool.query(
    `INSERT INTO security_events
     (user_id, event_type, ip_address, details)
     VALUES ($1, $2, $3, $4)`,
    [userId, eventType, ipAddress || null, details]
  );
}

module.exports = { recordSecurityEvent };

const { recordSecurityEvent } =
  require("../services/securityService");

await recordSecurityEvent({
  userId: user.id,
  eventType: "successful_login",
  ipAddress: req.ip,
  details: {
    method: "password"
  }
});
