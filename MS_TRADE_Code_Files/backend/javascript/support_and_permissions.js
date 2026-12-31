const pool = require("../config/db");

async function createTicket({
  userId,
  subject,
  category,
  message
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const ticketNumber =
      "MST-" + Date.now() + "-" +
      Math.floor(Math.random() * 1000);

    const ticket = await client.query(
      `INSERT INTO support_tickets
       (ticket_number, user_id, subject, category)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [ticketNumber, userId, subject, category]
    );

    await client.query(
      `INSERT INTO support_messages
       (ticket_id, sender_id, message)
       VALUES ($1, $2, $3)`,
      [ticket.rows[0].id, userId, message]
    );

    await client.query("COMMIT");
    return ticket.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function getCustomerTickets(userId) {
  const result = await pool.query(
    `SELECT id, ticket_number, subject, category,
            priority, status, created_at, updated_at
     FROM support_tickets
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return result.rows;
}

async function getTicketMessages(ticketId, userId) {
  const result = await pool.query(
    `SELECT m.id, m.message, m.created_at, m.sender_id
     FROM support_messages m
     JOIN support_tickets t ON t.id = m.ticket_id
     WHERE t.id = $1
       AND t.user_id = $2
       AND m.is_internal = FALSE
     ORDER BY m.created_at ASC`,
    [ticketId, userId]
  );

  return result.rows;
}

async function addCustomerMessage(ticketId, userId, message) {
  const ticket = await pool.query(
    `SELECT id, status FROM support_tickets
     WHERE id = $1 AND user_id = $2`,
    [ticketId, userId]
  );

  if (!ticket.rowCount) {
    throw new Error("Ticket not found");
  }

  if (["resolved", "closed"].includes(ticket.rows[0].status)) {
    throw new Error("This ticket is closed");
  }

  const result = await pool.query(
    `INSERT INTO support_messages
     (ticket_id, sender_id, message)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [ticketId, userId, message]
  );

  await pool.query(
    `UPDATE support_tickets
     SET status = 'open', updated_at = NOW()
     WHERE id = $1`,
    [ticketId]
  );

  return result.rows[0];
}

module.exports = {
  createTicket,
  getCustomerTickets,
  getTicketMessages,
  addCustomerMessage
};

const supportService = require("../services/supportService");

exports.createTicket = async (req, res) => {
  try {
    const { subject, category, message } = req.body;

    if (
      typeof subject !== "string" ||
      subject.trim().length < 4 ||
      subject.trim().length > 180 ||
      typeof category !== "string" ||
      typeof message !== "string" ||
      message.trim().length < 5 ||
      message.trim().length > 5000
    ) {
      return res.status(400).json({
        message: "Please provide a valid subject, category and message."
      });
    }

    const ticket = await supportService.createTicket({
      userId: req.user.id,
      subject: subject.trim(),
      category: category.trim(),
      message: message.trim()
    });

    res.status(201).json({
      message: "Support ticket created",
      ticket
    });
  } catch (error) {
    res.status(500).json({ message: "Could not create ticket" });
  }
};

exports.getMyTickets = async (req, res) => {
  try {
    const tickets = await supportService.getCustomerTickets(req.user.id);
    res.json({ tickets });
  } catch (error) {
    res.status(500).json({ message: "Could not load tickets" });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const messages = await supportService.getTicketMessages(
      req.params.ticketId,
      req.user.id
    );

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: "Could not load messages" });
  }
};

exports.replyToTicket = async (req, res) => {
  try {
    const { message } = req.body;

    if (
      typeof message !== "string" ||
      message.trim().length < 1 ||
      message.trim().length > 5000
    ) {
      return res.status(400).json({
        message: "Enter a message of up to 5,000 characters."
      });
    }

    const reply = await supportService.addCustomerMessage(
      req.params.ticketId,
      req.user.id,
      message.trim()
    );

    res.status(201).json({
      message: "Reply sent",
      reply
    });
  } catch (error) {
    const notFound = error.message === "Ticket not found";
    const closed = error.message === "This ticket is closed";

    res.status(notFound ? 404 : closed ? 409 : 500).json({
      message: notFound || closed
        ? error.message
        : "Could not send reply"
    });
  }
};

const express = require("express");
const router = express.Router();

const supportController = require("../controllers/supportController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.post("/tickets", supportController.createTicket);
router.get("/tickets", supportController.getMyTickets);
router.get("/tickets/:ticketId/messages", supportController.getMessages);
router.post("/tickets/:ticketId/messages", supportController.replyToTicket);

module.exports = router;

const supportRoutes = require("./routes/supportRoutes");

app.use("/api/support", supportRoutes);

{
  "subject": "My data purchase failed",
  "category": "data",
  "message": "I paid for my data bundle but it has not arrived."
}

const pool = require("../config/db");

module.exports = async function requireSupportStaff(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT role FROM users WHERE id = $1",
      [req.user.id]
    );

    const role = result.rows[0]?.role;

    if (!["super_admin", "operations", "support"].includes(role)) {
      return res.status(403).json({
        message: "Support staff access required"
      });
    }

    req.staffRole = role;
    next();
  } catch (error) {
    res.status(500).json({ message: "Permission check failed" });
  }
};
