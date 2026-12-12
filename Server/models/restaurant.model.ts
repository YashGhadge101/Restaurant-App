import { DataTypes, Model } from "sequelize";
import { sequelize } from "../db/sequelize";

export class Restaurant extends Model {
  declare id: number;
  declare userId: number;
  declare restaurantName: string;
  declare city: string;
  declare country: string;
  declare deliveryTime: number;
  declare cuisines: string[];
  declare imageUrl: string;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Restaurant.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    restaurantName: { type: DataTypes.STRING, allowNull: false },
    city: { type: DataTypes.STRING, allowNull: false },
    country: { type: DataTypes.STRING, allowNull: false },
    deliveryTime: { type: DataTypes.INTEGER, allowNull: false },
    cuisines: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    imageUrl: { type: DataTypes.TEXT, allowNull: false },
  },
  { sequelize, tableName: "restaurants", timestamps: true }
);
