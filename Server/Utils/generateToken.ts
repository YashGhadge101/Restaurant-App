import jwt from "jsonwebtoken";
import { Response } from "express";

export const generateToken = (res: Response, userId: number) => {
  const token = jwt.sign({ userId: String(userId) }, process.env.SECRET_KEY!, {
    expiresIn: "1d",
  });
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
  });
  return token;
};
