import mysql from "mysql2/promise";
import {
  sequelize,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_HOST,
  DB_PORT,
} from "./sequelize";
// Importing the models registers every table and relationship.
import "../models";

const connectDB = async (): Promise<void> => {
  // Create the database itself if it does not exist yet,
  // so no manual setup is needed in MySQL Workbench.
  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    // MySQL 8 default auth (caching_sha2_password) needs this on localhost.
    allowPublicKeyRetrieval: true,
  });
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME.replace(/`/g, "")}\``
  );
  await connection.end();

  await sequelize.authenticate();
  // Creates the tables if they do not exist yet.
  await sequelize.sync();
  console.log("MySQL Connected Successfully");
};

export default connectDB;
