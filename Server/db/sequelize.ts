import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

export const DB_NAME = process.env.DB_NAME || "food_app";
export const DB_USER = process.env.DB_USER || "root";
export const DB_PASSWORD = process.env.DB_PASSWORD || "";
export const DB_HOST = process.env.DB_HOST || "localhost";
export const DB_PORT = Number(process.env.DB_PORT || 3306);

// One shared Sequelize connection for the whole server (MySQL).
export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: "mysql",
  logging: false,
  dialectOptions: {
    // MySQL 8 default auth (caching_sha2_password) needs this on localhost.
    allowPublicKeyRetrieval: true,
  },
});
