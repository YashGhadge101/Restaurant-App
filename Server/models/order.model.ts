import { DataTypes, Model } from "sequelize";
import { sequelize } from "../db/sequelize";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "outfordelivery"
  | "delivered"
  | "paid";

export class Order extends Model {
  declare id: number;
  declare userId: number;
  declare restaurantId: number;
  declare deliveryEmail: string;
  declare deliveryName: string;
  declare deliveryAddress: string;
  declare deliveryCity: string;
  // Stored in paise, same as before (Stripe unit_amount total).
  declare totalAmount: number;
  declare status: OrderStatus;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Order.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    restaurantId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "restaurants", key: "id" },
      onDelete: "CASCADE",
    },
    deliveryEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },
    deliveryName: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },
    deliveryAddress: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: "",
    },
    deliveryCity: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },
    totalAmount: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM(
        "pending",
        "confirmed",
        "preparing",
        "outfordelivery",
        "delivered",
        "paid"
      ),
      allowNull: false,
      defaultValue: "pending",
    },
  },
  { sequelize, tableName: "orders", timestamps: true }
);

export class OrderItem extends Model {
  declare id: number;
  declare orderId: number;
  // Snapshot of the menu item at order time, so order history
  // stays correct even if the menu item is later edited or deleted.
  declare menuId: number;
  declare name: string;
  declare image: string;
  declare price: number;
  declare quantity: number;
}

OrderItem.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    orderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "orders", key: "id" },
      onDelete: "CASCADE",
    },
    menuId: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    image: { type: DataTypes.TEXT, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
  },
  { sequelize, tableName: "order_items", timestamps: false }
);
