import { Request, Response } from "express";
import uploadImageOnCloudinary from "../Utils/imageUpload";
import { Menu, Restaurant } from "../models";
import { parseId, serializeMenu } from "../Utils/serializers";

interface AddMenuRequest {
  name: string;
  description: string;
  price: string;
  restaurantId?: string;
}

interface EditMenuRequest {
  name?: string;
  description?: string;
  price?: string;
}

export const addMenu = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, description, price, restaurantId }: AddMenuRequest =
      req.body;
    const file = req.file;

    if (!name || !description || !price || !file) {
      res.status(400).json({
        success: false,
        message:
          "Name, description, price, image, and restaurantId are required.",
      });
      return;
    }

    const requestedRestaurantId = parseId(restaurantId);
    const userId = parseId(req.id);
    const restaurant = requestedRestaurantId
      ? await Restaurant.findByPk(requestedRestaurantId)
      : userId
        ? await Restaurant.findOne({ where: { userId } })
        : null;

    if (!restaurant) {
      res
        .status(404)
        .json({ success: false, message: "Restaurant not found." });
      return;
    }

    const imageUrl = await uploadImageOnCloudinary(file);
    const createdMenu = await Menu.create({
      name,
      description,
      price: Number(price),
      image: imageUrl,
      restaurantId: restaurant.id,
    });

    res.status(201).json({
      success: true,
      message: "Menu added successfully.",
      menu: serializeMenu(createdMenu),
    });
  } catch (error) {
    console.error("Error adding menu:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add menu. Please try again later.",
    });
  }
};

export const editMenu = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const menuId = parseId(req.params.id);
    const { name, description, price }: EditMenuRequest = req.body;
    const file = req.file;

    if (!menuId) {
      res
        .status(400)
        .json({ success: false, message: "Invalid menu ID format." });
      return;
    }

    const menu = await Menu.findByPk(menuId);
    if (!menu) {
      res.status(404).json({
        success: false,
        message: "Menu not found with the provided ID.",
      });
      return;
    }

    const updatedData: any = {};
    if (name) updatedData.name = name;
    if (description) updatedData.description = description;
    if (price) updatedData.price = Number(price);
    if (file) {
      updatedData.image = await uploadImageOnCloudinary(
        file as Express.Multer.File
      );
    }

    const updatedMenu = await menu.update(updatedData);

    res.status(200).json({
      success: true,
      message: "Menu updated successfully.",
      menu: serializeMenu(updatedMenu),
    });
  } catch (error) {
    console.error("Error editing menu:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update menu. Please try again later.",
    });
  }
};
