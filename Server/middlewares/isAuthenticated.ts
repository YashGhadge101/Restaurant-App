import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model";

declare global {
    namespace Express {
        interface Request {
            id?: string;
        }
    }
}

export interface AuthenticatedRequest extends Request {
    id?: string;
}

export const isAuthenticated = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

        if (!token) {
            res.status(401).json({ success: false, message: "User not authenticated" });
            return;
        }

        const decode = jwt.verify(token, process.env.SECRET_KEY!) as jwt.JwtPayload;

        if (!decode || !decode.userId) {
            res.status(401).json({ success: false, message: "Invalid token" });
            return;
        }

        req.id = decode.userId;
        next();
    } catch (error) {
        console.log("JWT Verification Error:", error);
        res.status(401).json({ success: false, message: "Authentication failed" });
    }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    // TODO: bcrypt.compare for real apps
    if (user.password !== password) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.SECRET_KEY!,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      token, // frontend saves this
      user,
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};