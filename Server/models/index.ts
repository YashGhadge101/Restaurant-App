import { User } from "./user.model";
import { Restaurant } from "./restaurant.model";
import { Menu } from "./menu.model";
import { Order, OrderItem } from "./order.model";

// Relationships between the MySQL tables.
User.hasMany(Restaurant, { foreignKey: "userId", as: "restaurants" });
Restaurant.belongsTo(User, { foreignKey: "userId", as: "user" });

Restaurant.hasMany(Menu, { foreignKey: "restaurantId", as: "menus" });
Menu.belongsTo(Restaurant, { foreignKey: "restaurantId", as: "restaurant" });

User.hasMany(Order, { foreignKey: "userId", as: "orders" });
Order.belongsTo(User, { foreignKey: "userId", as: "user" });

Restaurant.hasMany(Order, { foreignKey: "restaurantId", as: "orders" });
Order.belongsTo(Restaurant, { foreignKey: "restaurantId", as: "restaurant" });

Order.hasMany(OrderItem, { foreignKey: "orderId", as: "cartItems" });
OrderItem.belongsTo(Order, { foreignKey: "orderId", as: "order" });

export { User, Restaurant, Menu, Order, OrderItem };
