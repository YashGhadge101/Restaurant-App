import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Op } from "sequelize";
import { User } from "../models";
import {
  sendPasswordResetEmail,
  sendResetSuccessEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
} from "../MT/email";
import { generateVerificationCode } from "../Utils/generateVerificationCode";
import cloudinary from "../Utils/Cloudinary";
import { generateToken } from "../Utils/generateToken";
import { parseId, serializeUser } from "../Utils/serializers";

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { fullname, email, password, contact } = req.body;
    if (await User.findOne({ where: { email } })) {
      res.status(400).json({
        success: false,
        message: "User already exists with this email",
      });
      return;
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = generateVerificationCode();

    const user = await User.create({
      fullname,
      email,
      password: hashedPassword,
      contact: String(contact),
      verificationToken,
      verificationTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    generateToken(res, user.id);
    // Always show the code in the server terminal during local
    // development, so signup never gets stuck waiting for an email.
    if (process.env.NODE_ENV !== "production") {
      console.log(
        `📧 Verification code for ${email}: ${verificationToken}`
      );
    }
    try {
      await sendVerificationEmail(email, verificationToken);
    } catch (emailError) {
      // Signup should not fail just because the email could not be sent.
      console.error("❌ Verification email failed:", emailError);
    }
    res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(400).json({
        success: false,
        message: "Incorrect email or password",
      });
      return;
    }
    generateToken(res, user.id);
    const updatedUser = await user.update({ lastLogin: new Date() });
    res.status(200).json({
      success: true,
      message: `Welcome back ${user.fullname}`,
      user: serializeUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { verificationCode } = req.body;

    const user = await User.findOne({
      where: {
        verificationToken: String(verificationCode),
        verificationTokenExpiresAt: { [Op.gt]: new Date() },
      },
    });
    if (!user) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired verification token",
      });
      return;
    }
    const updatedUser = await user.update({
      isVerified: true,
      verificationToken: null,
      verificationTokenExpiresAt: null,
    });
    try {
      await sendWelcomeEmail(user.email, user.fullname);
    } catch (emailError) {
      console.error("❌ Welcome email failed:", emailError);
    }
    res.status(200).json({
      success: true,
      message: "Email verified successfully.",
      user: serializeUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;
    const user = await User.findOne({
      where: {
        resetPasswordToken: token,
        resetPasswordTokenExpiresAt: { [Op.gt]: new Date() },
      },
    });
    if (!user) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired reset token",
      });
      return;
    }
    await user.update({
      password: await bcrypt.hash(newPassword, 10),
      resetPasswordToken: null,
      resetPasswordTokenExpiresAt: null,
    });
    try {
      await sendResetSuccessEmail(user.email);
    } catch (emailError) {
      console.error("❌ Reset success email failed:", emailError);
    }
    res.status(200).json({
      success: true,
      message: "Password reset successfully.",
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.clearCookie("token").status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      res.status(400).json({
        success: false,
        message: "User doesn't exist",
      });
      return;
    }
    const resetToken = crypto.randomBytes(40).toString("hex");
    await user.update({
      resetPasswordToken: resetToken,
      resetPasswordTokenExpiresAt: new Date(Date.now() + 3600000),
    });
    await sendPasswordResetEmail(
      user.email,
      `${process.env.FRONTEND_URL}/resetpassword/${resetToken}`
    );
    res.status(200).json({
      success: true,
      message: "Password reset link sent to your email",
    });
  } catch (error) {
    next(error);
  }
};

export const checkAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = parseId(req.id);
    const user = userId
      ? await User.findByPk(userId)
      : null;

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({ success: true, user: serializeUser(user) });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = parseId(req.id);
    if (!userId) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }
    const { fullname, email, address, city, country, profilePicture } =
      req.body;

    const updatedData: any = { fullname, email, address, city, country };
    if (profilePicture) {
      const cloudResponse = await cloudinary.uploader.upload(profilePicture);
      updatedData.profilePicture = cloudResponse.secure_url;
    }

    const existingUser = await User.findByPk(userId);
    if (!existingUser) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }
    const user = await existingUser.update(updatedData);
    res.status(200).json({
      success: true,
      user: serializeUser(user),
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
