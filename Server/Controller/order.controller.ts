import { Request, Response } from "express";
import Stripe from "stripe";
import { Menu, Order, OrderItem, Restaurant, User } from "../models";

const includeOrderRelations = [
  { model: Restaurant, as: "restaurant" },
  { model: User, as: "user" },
  { model: OrderItem, as: "cartItems" },
];
import { parseId, serializeOrder } from "../Utils/serializers";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

type CheckoutSessionRequest = {
  restaurantId: string;
  deliveryDetails: {
    name: string;
    email?: string;
    contact?: string;
    address: string;
    city?: string;
    country?: string;
  };
  cartItems: {
    menuId: string;
    name?: string;
    image?: string;
    price?: string;
    quantity: string;
  }[];
};

const VALID_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "outfordelivery",
  "delivered",
] as const;

export const createCheckoutSession = async (
  req: Request,
  res: Response
): Promise<void> => {
  let createdOrderId: number | null = null;
  try {
    const checkoutSessionRequest: CheckoutSessionRequest = req.body;
    const restaurantId = parseId(checkoutSessionRequest.restaurantId);
    const userId = parseId(req.id);

    const restaurant = restaurantId
      ? await Restaurant.findByPk(restaurantId, {
          include: [{ model: Menu, as: "menus" }],
        })
      : null;
    if (!restaurant || !userId) {
      res
        .status(404)
        .json({ success: false, message: "Restaurant not found." });
      return;
    }

    const menuItems: Menu[] = (restaurant as any).menus || [];
    const orderItems = checkoutSessionRequest.cartItems.map((item) => {
      const menu = menuItems.find(
        (menuItem) => String(menuItem.id) === String(item.menuId)
      );
      return {
        menuId: menu?.id ?? parseId(item.menuId) ?? 0,
        name: menu?.name || item.name || "Item",
        image: menu?.image || item.image || "",
        price: menu?.price ?? Number(item.price || 0),
        quantity: Number(item.quantity),
      };
    });

    const lineItems = orderItems.map((item) => {
      const productData: any = { name: item.name };
      if (item.image) productData.images = [item.image];
      return {
        price_data: {
          currency: "inr",
          product_data: productData,
          unit_amount: Math.round(Number(item.price) * 100),
        },
        quantity: item.quantity,
      };
    });

    const totalAmount = lineItems.reduce(
      (acc, item) => acc + item.price_data.unit_amount * item.quantity,
      0
    );

    const order = await Order.create({
      restaurantId: restaurant.id,
      userId,
      deliveryEmail: checkoutSessionRequest.deliveryDetails.email || "",
      deliveryName: checkoutSessionRequest.deliveryDetails.name || "",
      deliveryAddress: checkoutSessionRequest.deliveryDetails.address || "",
      deliveryCity: checkoutSessionRequest.deliveryDetails.city || "",
      totalAmount,
      status: "pending",
    });
    await OrderItem.bulkCreate(
      orderItems.map((item) => ({ ...item, orderId: order.id }))
    );
    createdOrderId = order.id;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      shipping_address_collection: {
        allowed_countries: ["GB", "US", "CA", "IN"],
      },
      line_items: lineItems,
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL}/order/status`,
      cancel_url: `${process.env.FRONTEND_URL}/cart`,
      metadata: {
        orderId: String(order.id),
        images: JSON.stringify(
          menuItems.slice(0, 3).map((item) => item.image?.slice(0, 50))
        ),
      },
    });

    if (!session.url) {
      await order.destroy();
      createdOrderId = null;
      res
        .status(400)
        .json({ success: false, message: "Error while creating session" });
      return;
    }

    res.status(200).json({ session });
  } catch (error) {
    if (createdOrderId) {
      await Order.destroy({ where: { id: createdOrderId } }).catch(
        () => undefined
      );
    }
    console.error("❌ Error creating checkout session:", error);
    res.status(500).json({ message: "Internal server error" });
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
    console.error("❌ Error fetching restaurant orders:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getOrders = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = parseId(req.id);
    const orders = userId
      ? await Order.findAll({
          where: { userId },
          include: includeOrderRelations,
          order: [["createdAt", "DESC"]],
        })
      : [];

    res.status(200).json({
      success: true,
      orders: orders.map(serializeOrder),
    });
  } catch (error) {
    console.error("❌ Error fetching user orders:", error);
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

export const stripeWebhook = async (
  req: Request,
  res: Response
): Promise<void> => {
  const sig = req.headers["stripe-signature"]!;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    console.error("❌ Webhook signature verification failed:", err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = parseId(session.metadata?.orderId);

    if (orderId) {
      await Order.update(
        { status: "paid" },
        { where: { id: orderId } }
      );
      console.log("✅ Order marked as paid:", orderId);
    }
  }

  res.status(200).send("Webhook received.");
};
