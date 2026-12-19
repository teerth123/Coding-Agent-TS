import { z } from "zod";
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWTSecret = Bun.env.JWTSecret;

export const signinSchema = z.object({
  email: z.email(),
  password: z.string().min(6).max(16),
});

export async function signupMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { email, password } = req.body;
  const parsed = await signinSchema.safeParse({ email, password });
  if (!parsed.success) {
    return res.status(500).json({
      msg: "unexpected format of body",
      status: "-",
    });
  } else {
    return next();
  }
}

// so every time we can just do if(!userId) {return user is not authenticated}
export interface myReq extends Request {
  id?: number;
  email?: string;
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!JWTSecret) {
      return res.status(500).json({
        msg: "no jwt secret found",
        status: "-",
      });
    }

    const head = req.headers.authorization;
    if (!head || !head.startsWith("Bearer")) {
      return res.status(500).json({
        msg: "no token found",
        status: "-",
      });
    }
    const token = head.split(" ")[1];

    if (!token) {
      return res.json({
        msg: "no token found",
        status: "-",
      });
    }
    const decoded = jwt.verify(token, JWTSecret);
    if (
      typeof decoded === "string" ||
      typeof decoded.email !== "string" ||
      typeof decoded.id !== "number"
    ) {
      return res.status(401).json({ msg: "invalid token", status: "-" });
    }

    const user = req as myReq;
    user.email = decoded.email;
    user.id = decoded.id;

    return next();
  } catch (e) {
    return res.status(500).json({
      msg: String(e),
      status: "-",
    });
  }
}
