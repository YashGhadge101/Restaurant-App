// The Client was built against the old MongoDB API shape (_id as a string,
// restaurant.user, order.deliveryDetails, order.cartItems, ...).
// MySQL rows use numeric ids, so these helpers keep the API responses
// exactly the same shape and the Client needs no changes.

const toPlain = (value: any) =>
  value && typeof value.toJSON === "function" ? value.toJSON() : value;

export const parseId = (value: unknown): number | null => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const serializeUser = (input: any) => {
  const user = toPlain(input);
  if (!user) return user;
  const {
    password,
    resetPasswordToken,
    resetPasswordTokenExpiresAt,
    verificationToken,
    verificationTokenExpiresAt,
    ...safeUser
  } = user;
  return {
    ...safeUser,
    _id: String(user.id),
    contact: Number(user.contact),
  };
};

export const serializeMenu = (input: any) => {
  const menu = toPlain(input);
  if (!menu) return menu;
  return {
    ...menu,
    _id: String(menu.id),
    restaurantId: String(menu.restaurantId),
  };
};

export const serializeRestaurant = (input: any) => {
  const restaurant = toPlain(input);
  if (!restaurant) return restaurant;
  const { userId, menus, ...rest } = restaurant;
  return {
    ...rest,
    _id: String(restaurant.id),
    user: String(userId),
    cuisines: Array.isArray(restaurant.cuisines)
      ? restaurant.cuisines
      : typeof restaurant.cuisines === "string"
        ? JSON.parse(restaurant.cuisines || "[]")
        : [],
    menus: Array.isArray(menus) ? menus.map(serializeMenu) : [],
  };
};

export const serializeOrder = (input: any) => {
  const order = toPlain(input);
  if (!order) return order;
  const {
    userId,
    restaurantId,
    deliveryEmail,
    deliveryName,
    deliveryAddress,
    deliveryCity,
    cartItems,
    user,
    restaurant,
    ...rest
  } = order;
  return {
    ...rest,
    _id: String(order.id),
    user: user ? serializeUser(user) : String(userId),
    restaurant: restaurant
      ? serializeRestaurant(restaurant)
      : String(restaurantId),
    deliveryDetails: {
      email: deliveryEmail,
      name: deliveryName,
      address: deliveryAddress,
      city: deliveryCity,
    },
    cartItems: Array.isArray(cartItems)
      ? cartItems.map((item: any) => ({
          _id: String(item.id),
          menuId: String(item.menuId),
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
        }))
      : [],
  };
};
