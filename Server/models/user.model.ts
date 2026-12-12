import { DataTypes, Model } from "sequelize";
import { sequelize } from "../db/sequelize";

export class User extends Model {
  declare id: number;
  declare fullname: string;
  declare email: string;
  declare password: string;
  declare contact: string;
  declare address: string;
  declare city: string;
  declare country: string;
  declare profilePicture: string;
  declare admin: boolean;
  declare lastLogin: Date;
  declare isVerified: boolean;
  declare resetPasswordToken: string | null;
  declare resetPasswordTokenExpiresAt: Date | null;
  declare verificationToken: string | null;
  declare verificationTokenExpiresAt: Date | null;
  declare createdAt: Date;
  declare updatedAt: Date;
}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    fullname: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    contact: { type: DataTypes.STRING, allowNull: false },
    address: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "Update your address",
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "Update your city",
    },
    country: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "Update your country",
    },
    profilePicture: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: "",
    },
    admin: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    lastLogin: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    resetPasswordToken: { type: DataTypes.STRING, allowNull: true },
    resetPasswordTokenExpiresAt: { type: DataTypes.DATE, allowNull: true },
    verificationToken: { type: DataTypes.STRING, allowNull: true },
    verificationTokenExpiresAt: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: "users", timestamps: true }
);
