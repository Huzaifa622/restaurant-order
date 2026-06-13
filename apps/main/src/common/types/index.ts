export type OrderStatus = "pending" | "preparing" | "ready" | "delivered" | "refunded" | "cancelled";
export type UserRole = "owner" | "admin" | "staff";
export type MenuItemStatus = "live" | "draft" | "paused";

export type {
  Restaurant,
  NewRestaurant,
  Profile,
  NewProfile,
  RestaurantTable,
  NewRestaurantTable,
  MenuCategory,
  NewMenuCategory,
  MenuItem,
  NewMenuItem,
  ItemVariant,
  NewItemVariant,
  ItemExtra,
  NewItemExtra,
  Order,
  NewOrder,
  OrderItem,
  NewOrderItem,
  OrderItemExtra,
  NewOrderItemExtra,
} from "@/db/schema";
