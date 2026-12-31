import { Router } from "express";
import { randomUUID } from "crypto";
import { database } from "../database";
import {
  authenticate,
  AuthRequest
} from "../middleware/auth";

const router = Router();

router.post(
  "/orders",
  authenticate,
  async (req: AuthRequest, res) => {
    try {
      const {
        serviceType,
        sourceCurrency,
        targetCurrency,
        sourceAmount
      } = req.body;

      const allowedServices = [
        "crypto",
        "gift_card",
        "usd_to_ngn",
        "ngn_to_usd"
      ];

      const amount = Number(sourceAmount);

      if (
        !allowedServices.includes(serviceType) ||
        typeof sourceCurrency !== "string" ||
        typeof targetCurrency !== "string" ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid exchange request"
        });
      }

      const reference = `MS-${randomUUID()}`;

      const result = await database.query(
        `INSERT INTO exchange_orders (
          user_id, reference, service_type,
          source_currency, target_currency,
          source_amount
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING reference, status, created_at`,
        [
          req.userId,
          reference,
          serviceType,
          sourceCurrency,
          targetCurrency,
          amount
        ]
      );

      return res.status(201).json({
        success: true,
        order: result.rows[0]
      });

    } catch {
      return res.status(500).json({
        success: false,
        message: "Could not create exchange request"
      });
    }
  }
);

export default router;
