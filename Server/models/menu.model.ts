import { DataTypes, Model } from "sequelize";
import { sequelize } from "../db/sequelize";

export class Menu extends Model {
  declare id: number;
  declare name: string;
  declare description: string;
  declare price: number;
  declare image: string;
  declare restaurantId: number;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Menu.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
    image: { type: DataTypes.TEXT, allowNull: false },
    restaurantId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "restaurants", key: "id" },
      onDelete: "CASCADE",
    },
  },
  { sequelize, tableName: "menus", timestamps: true }
);
