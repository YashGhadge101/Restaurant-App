import { Request, Response } from "express";
import uploadImageOnCloudinary from "../Utils/imageUpload";
import { Menu, Order, OrderItem, Restaurant, User } from "../models";

const includeMenus = [{ model: Menu, as: "menus" }];
const includeOrderRelations = [
  { model: Restaurant, as: "restaurant" },
  { model: User, as: "user" },
  { model: OrderItem, as: "cartItems" },
];
import {
  parseId,
  serializeMenu,
  serializeOrder,
  serializeRestaurant,
} from "../Utils/serializers";

const parseCuisines = (cuisines: unknown): string[] => {
  if (Array.isArray(cuisines)) return cuisines.map(String);
  if (typeof cuisines === "string" && cuisines.trim()) {
    try {
      const parsed = JSON.parse(cuisines);
      return Array.isArray(parsed) ? parsed.map(String) : [String(parsed)];
    } catch {
      return cuisines
        .split(",")
        .map((cuisine) => cuisine.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const VALID_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "outfordelivery",
  "delivered",
] as const;

export const createRestaurant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { restaurantName, city, country, deliveryTime, cuisines } =
      req.body;
    const file = req.file;
    const userId = parseId(req.id);

    if (!file) {
      res.status(400).json({
        success: false,
        message: "Image is required",
      });
      return;
    }
    if (!userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    const imageUrl = await uploadImageOnCloudinary(
      file as Express.Multer.File
    );
    const createdRestaurant = await Restaurant.create({
      userId,
      restaurantName,
      city,
      country,
      deliveryTime: Number(deliveryTime),
      cuisines: parseCuisines(cuisines),
      imageUrl,
    });

    res.status(201).json({
      success: true,
      message: "Restaurant Added",
      restaurant: serializeRestaurant(createdRestaurant),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getRestaurant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = parseId(req.id);
    const restaurants = userId
      ? await Restaurant.findAll({
          where: { userId },
          include: includeMenus,
          order: [["createdAt", "DESC"]],
        })
      : [];
    if (restaurants.length === 0) {
      res.status(404).json({
        success: false,
        restaurants: [],
        message: "Restaurants not found",
      });
      return;
    }
    res.status(200).json({
      success: true,
      restaurants: restaurants.map(serializeRestaurant),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateRestaurant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      restaurantName,
      city,
      country,
      deliveryTime,
      cuisines,
      restaurantId,
    } = req.body;
    const file = req.file;
    const id = parseId(restaurantId || req.params.restaurantId);

    if (!id) {
      res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
      return;
    }

    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
      return;
    }

    const updatedData: any = {
      restaurantName,
      city,
      country,
      deliveryTime: Number(deliveryTime),
      cuisines: parseCuisines(cuisines),
    };
    if (file) {
      updatedData.imageUrl = await uploadImageOnCloudinary(
        file as Express.Multer.File
      );
    }

    const updatedRestaurant = await restaurant.update(updatedData);

    res.status(200).json({
      success: true,
      message: "Restaurant updated",
      restaurant: serializeRestaurant(updatedRestaurant),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getRestaurantMenus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const restaurantId = parseId(req.params.restaurantId);

    if (!restaurantId) {
      res.status(400).json({
        success: false,
        message: "Invalid restaurant ID format.",
      });
      return;
    }

    const restaurant = await Restaurant.findByPk(restaurantId);
    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
      return;
    }

    const menus = await Menu.findAll({
      where: { restaurantId },
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({
      success: true,
      menus: menus.map(serializeMenu),
    });
  } catch (error) {
    console.error("Error fetching menus:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getRestaurantOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = parseId(req.id);
    const restaurant = userId
      ? await Restaurant.findOne({ where: { userId } })
      : null;
    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
      return;
    }

    const orders = await Order.findAll({
      where: { restaurantId: restaurant.id },
      include: includeOrderRelations,
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({
      success: true,
      orders: orders.map(serializeOrder),
    });
  } catch (error) {
    console.error("Error in getRestaurantOrder:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateOrderStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const orderId = parseId(req.params.orderId);
    const status = String(req.body.status || "").toLowerCase();

    if (
      !VALID_ORDER_STATUSES.includes(
        status as (typeof VALID_ORDER_STATUSES)[number]
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
      return;
    }
    if (!orderId) {
      res.status(404).json({
        success: false,
        message: "Order not found",
      });
      return;
    }

    const existingOrder = await Order.findByPk(orderId);
    if (!existingOrder) {
      res.status(404).json({
        success: false,
        message: "Order not found",
      });
      return;
    }

    await existingOrder.update({
      status: status as (typeof VALID_ORDER_STATUSES)[number],
    });
    const order = await Order.findByPk(orderId, {
      include: includeOrderRelations,
    });

    res.status(200).json({
      success: true,
      order: serializeOrder(order),
      message: "Order status updated successfully",
    });
  } catch (error) {
    console.error("❌ Error updating order status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const searchRestaurant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const searchText = req.params.searchText || "";
    const searchQuery = (req.query.searchQuery as string) || "";
    const selectedCuisines = ((req.query.selectedCuisines as string) || "")
      .split(",")
      .filter((cuisine) => cuisine);

    const restaurants = await Restaurant.findAll({
      include: includeMenus,
    });

    const matchesText = (value: string, text: string) =>
      value.toLowerCase().includes(text.toLowerCase());

    const filtered = restaurants.filter((restaurant) => {
      const cuisines = parseCuisines(restaurant.cuisines);

      if (
        searchText &&
        !(
          matchesText(restaurant.restaurantName, searchText) ||
          matchesText(restaurant.city, searchText) ||
          matchesText(restaurant.country, searchText)
        )
      ) {
        return false;
      }

      if (
        searchQuery &&
        !(
          matchesText(restaurant.restaurantName, searchQuery) ||
          cuisines.some((cuisine) => matchesText(cuisine, searchQuery))
        )
      ) {
        return false;
      }

      if (
        selectedCuisines.length > 0 &&
        !selectedCuisines.some((selected) =>
          cuisines.some(
            (cuisine) => cuisine.toLowerCase() === selected.toLowerCase()
          )
        )
      ) {
        return false;
      }

      return true;
    });

    res.status(200).json({
      success: true,
      data: filtered.map(serializeRestaurant),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getSingleRestaurant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const restaurantId = parseId(req.params.id);
    const restaurant = restaurantId
      ? await Restaurant.findByPk(restaurantId, {
          include: includeMenus,
        })
      : null;
    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
      return;
    }
    res.status(200).json({
      success: true,
      restaurant: serializeRestaurant(restaurant),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
