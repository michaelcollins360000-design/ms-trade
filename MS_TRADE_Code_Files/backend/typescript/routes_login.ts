import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { database } from "../database";

const router = Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details"
      });
    }

    const result = await database.query(
      `SELECT id, full_name, email, password_hash
       FROM users WHERE email = $1`,
      [email.trim().toLowerCase()]
    );

    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(
      password,
      user.password_hash
    ))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
      { userId: user.id },
      secret,
      { expiresIn: "15m" }
    );

    return res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email
      }
    });

  } catch {
    return res.status(500).json({
      success: false,
      message: "Login could not be completed"
    });
  }
});

export default router;
