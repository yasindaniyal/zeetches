"use client";

import type {
  ProductVariant,
  ProductWithRelations,
} from "@/lib/database.types";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";

interface CartItem {
  productId: string;
  variantId: string | null;
  quantity: number;
  product: ProductWithRelations;
  variant: ProductVariant | null;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  isLoading: boolean;
  couponCode: string | null;
  discount: number;
}

type CartAction =
  | { type: "SET_ITEMS"; items: CartItem[] }
  | { type: "ADD_ITEM"; item: CartItem }
  | { type: "REMOVE_ITEM"; productId: string; variantId: string | null }
  | {
      type: "UPDATE_QUANTITY";
      productId: string;
      variantId: string | null;
      quantity: number;
    }
  | { type: "TOGGLE_CART" }
  | { type: "OPEN_CART" }
  | { type: "SET_LOADING"; loading: boolean }
  | { type: "SET_COUPON"; code: string | null; discount: number }
  | { type: "CLEAR_CART" };

const initialState: CartState = {
  items: [],
  isOpen: false,
  isLoading: false,
  couponCode: null,
  discount: 0,
};

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "SET_ITEMS":
      return { ...state, items: action.items };
    case "ADD_ITEM": {
      const existingIndex = state.items.findIndex(
        (item) =>
          item.productId === action.item.productId &&
          item.variantId === action.item.variantId,
      );
      if (existingIndex >= 0) {
        const newItems = [...state.items];
        newItems[existingIndex] = {
          ...newItems[existingIndex],
          quantity: newItems[existingIndex].quantity + action.item.quantity,
        };
        return { ...state, items: newItems, isOpen: true };
      }
      return { ...state, items: [...state.items, action.item], isOpen: true };
    }
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter(
          (item) =>
            !(
              item.productId === action.productId &&
              item.variantId === action.variantId
            ),
        ),
      };
    case "UPDATE_QUANTITY": {
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(
            (item) =>
              !(
                item.productId === action.productId &&
                item.variantId === action.variantId
              ),
          ),
        };
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.productId &&
          item.variantId === action.variantId
            ? { ...item, quantity: action.quantity }
            : item,
        ),
      };
    }
    case "TOGGLE_CART":
      return { ...state, isOpen: !state.isOpen };
    case "OPEN_CART":
      return { ...state, isOpen: true };
    case "SET_LOADING":
      return { ...state, isLoading: action.loading };
    case "SET_COUPON":
      return { ...state, couponCode: action.code, discount: action.discount };
    case "CLEAR_CART":
      return { ...state, items: [], couponCode: null, discount: 0 };
    default:
      return state;
  }
}

interface WishlistState {
  items: string[];
  isLoading: boolean;
}

type WishlistAction =
  | { type: "SET_ITEMS"; items: string[] }
  | { type: "ADD_ITEM"; productId: string }
  | { type: "REMOVE_ITEM"; productId: string }
  | { type: "SET_LOADING"; loading: boolean };

const wishlistInitialState: WishlistState = {
  items: [],
  isLoading: false,
};

function wishlistReducer(
  state: WishlistState,
  action: WishlistAction,
): WishlistState {
  switch (action.type) {
    case "SET_ITEMS":
      return { ...state, items: action.items };
    case "ADD_ITEM":
      if (state.items.includes(action.productId)) return state;
      return { ...state, items: [...state.items, action.productId] };
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((id) => id !== action.productId),
      };
    case "SET_LOADING":
      return { ...state, isLoading: action.loading };
    default:
      return state;
  }
}

// ------- localStorage helpers -------
const CART_KEY = "zeetches_cart";
const WISHLIST_KEY = "zeetches_wishlist";

function saveCartToLocalStorage(items: CartItem[]) {
  try {
    // Strip circular product data to only what we need for persistence
    const simplified = items.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      product: item.product,
      variant: item.variant,
    }));
    localStorage.setItem(CART_KEY, JSON.stringify(simplified));
  } catch {}
}

function loadCartFromLocalStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

function saveWishlistToLocalStorage(items: string[]) {
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  } catch {}
}

function loadWishlistFromLocalStorage(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

interface StoreContextType {
  cart: CartState;
  wishlist: WishlistState;
  addToCart: (
    product: ProductWithRelations,
    variant: ProductVariant | null,
    quantity?: number,
  ) => void;
  removeFromCart: (productId: string, variantId: string | null) => void;
  updateCartQuantity: (
    productId: string,
    variantId: string | null,
    quantity: number,
  ) => void;
  toggleCart: () => void;
  openCart: () => void;
  applyCoupon: (code: string) => Promise<{ valid: boolean; message: string }>;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  cartTotal: number;
  cartSubtotal: number;
  cartCount: number;
  isHydrated: boolean;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, dispatchCart] = useReducer(cartReducer, initialState);
  const [wishlist, dispatchWishlist] = useReducer(
    wishlistReducer,
    wishlistInitialState,
  );

  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const savedCart = loadCartFromLocalStorage();
    if (savedCart.length > 0) {
      dispatchCart({ type: "SET_ITEMS", items: savedCart });
    }

    const savedWishlist = loadWishlistFromLocalStorage();
    if (savedWishlist.length > 0) {
      dispatchWishlist({ type: "SET_ITEMS", items: savedWishlist });
    }

    setIsHydrated(true);
  }, []);

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    if (cart.items.length >= 0) {
      saveCartToLocalStorage(cart.items);
    }
  }, [cart.items]);

  // Persist wishlist to localStorage
  useEffect(() => {
    saveWishlistToLocalStorage(wishlist.items);
  }, [wishlist.items]);

  function addToCart(
    product: ProductWithRelations,
    variant: ProductVariant | null,
    quantity = 1,
  ) {
    dispatchCart({
      type: "ADD_ITEM",
      item: {
        productId: product.id,
        variantId: variant?.id || null,
        quantity,
        product,
        variant,
      },
    });
  }

  function removeFromCart(productId: string, variantId: string | null) {
    dispatchCart({ type: "REMOVE_ITEM", productId, variantId });
  }

  function updateCartQuantity(
    productId: string,
    variantId: string | null,
    quantity: number,
  ) {
    dispatchCart({ type: "UPDATE_QUANTITY", productId, variantId, quantity });
  }

  async function applyCoupon(
    code: string,
  ): Promise<{ valid: boolean; message: string }> {
    // Simple local coupon check - extend as needed
    const DEMO_COUPONS: Record<string, number> = {
      WELCOME10: 10,
      SAVE20: 20,
      ZEETCHES15: 15,
    };

    const upper = code.toUpperCase().trim();
    const discountPct = DEMO_COUPONS[upper];

    if (!discountPct) {
      return { valid: false, message: "Invalid promo code" };
    }

    const discount = (cartSubtotal * discountPct) / 100;
    dispatchCart({ type: "SET_COUPON", code: upper, discount });
    return {
      valid: true,
      message: `Code applied! You save Rs. ${Math.round(discount).toLocaleString("en-PK")} (${discountPct}% off)`,
    };
  }

  function clearCart() {
    dispatchCart({ type: "CLEAR_CART" });
    saveCartToLocalStorage([]);
  }

  function toggleCart() {
    dispatchCart({ type: "TOGGLE_CART" });
  }

  function openCart() {
    dispatchCart({ type: "OPEN_CART" });
  }

  function toggleWishlist(productId: string) {
    if (wishlist.items.includes(productId)) {
      dispatchWishlist({ type: "REMOVE_ITEM", productId });
    } else {
      dispatchWishlist({ type: "ADD_ITEM", productId });
    }
  }

  function isInWishlist(productId: string) {
    return wishlist.items.includes(productId);
  }

  const cartSubtotal = cart.items.reduce((sum, item) => {
    if (!item.product) return sum;
    const price =
      item.product.base_price + (item.variant?.price_adjustment || 0);
    return sum + price * item.quantity;
  }, 0);

  const cartTotal = Math.max(0, cartSubtotal - cart.discount);
  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        toggleCart,
        openCart,
        applyCoupon,
        clearCart,
        toggleWishlist,
        isInWishlist,
        cartTotal,
        cartSubtotal,
        cartCount,
        isHydrated,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}
