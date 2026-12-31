import { Router } from "express";
import bcrypt from "bcrypt";
import { database } from "../database";

const router = Router();

// Customer registration
router.post("/register", async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !fullName.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      password.length < 12
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide valid details and a password of at least 12 characters."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await database.query(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, full_name, email, created_at`,
      [fullName.trim(), email.trim().toLowerCase(), passwordHash]
    );

    return res.status(201).json({
      success: true,
      user: result.rows[0]
    });

  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration could not be completed."
    });
  }
});

export default router;
