import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model"; 

// 👉 LOGIN CONTROLLER
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    // TODO: check password properly (bcrypt.compare)
    if (user.password !== password) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    // ✅ create JWT with userId
    const token = jwt.sign(
      { userId: user._id },
      process.env.SECRET_KEY!,
      { expiresIn: "1d" }
    );

    // send token + user back
    res.json({
      success: true,
      token, // 🔑 frontend will store this in localStorage
      user,
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
