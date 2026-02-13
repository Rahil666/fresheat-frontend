
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { endpoints } from '../lib/api';

interface CartItem {
  id: string; // This is actually an ID in database for auth user, but for guest it might be product ID or generated.
  product_id: string;
  variant_id?: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    images: string[];
    stock_quantity: number;
    unit: string;
    slug: string; // Added slug
    variant?: {
        id: string;
        name: string;
        price: number;
        image?: string;
    } | null;
  };
}

interface CartContextType {
  items: CartItem[];
  loading: boolean;
  addToCart: (productId: string, quantity?: number, productData?: any, replace?: boolean, variantId?: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => Promise<void>;
  removeFromCart: (productId: string, variantId?: string) => Promise<void>;
  clearCart: () => Promise<void>;
  cartCount: number;
  cartTotal: number;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Initial load
  useEffect(() => {
    fetchCart();
  }, [user]); // Re-fetch when user changes

  const fetchCart = async () => {
    setLoading(true);
    try {
      if (user) {
        // Fetch from backend
        const response = await endpoints.cart.get();
        // Backend returns normalized items, ensure structure matches CartItem
        // Backend: { id, user_id, product_id, quantity, product: {...} }
        // Actually my backend controller returns flattened structure with product data at top level?
        // Let's check cartController.js:
        // SELECT ci.*, ... 
        // formattedItems map: ... product: { ... }
        // So structure is: { id, user_id, product_id, quantity, product: { ... } }
        setItems(response.data as CartItem[]);
      } else {
        // Load from local storage
        const saved = localStorage.getItem('guest_cart');
        if (saved) {
           setItems(JSON.parse(saved));
        } else {
           setItems([]);
        }
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveGuestCart = (newItems: CartItem[]) => {
    setItems(newItems);
    localStorage.setItem('guest_cart', JSON.stringify(newItems));
  };

  const addToCart = async (productId: string, quantity = 1, productData?: any, replace = false, variantId?: string) => {
    const qty = Number(quantity);
    try {
      if (user) {
        await endpoints.cart.add({ product_id: productId, quantity: qty, replace, variant_id: variantId });
        await fetchCart();
      } else {
        // Guest Logic
        const newItems = [...items];
        const existingIndex = newItems.findIndex(i => i.product_id === productId && i.variant_id === variantId);

        if (existingIndex > -1) {
          if (replace) {
            newItems[existingIndex].quantity = qty;
          } else {
            newItems[existingIndex].quantity += qty;
          }
        } else {
          if (!productData) {
            console.error("Product data required for guest cart addition");
            // Optionally fetch it here if missing, but better to pass it.
            return;
          }
          newItems.push({
            id: `guest_${Date.now()}`,
            product_id: productId,
            quantity: qty,
            product: {
              id: productData.id,
              name: productData.name,
              price: productData.price,
              images: productData.images,
              stock_quantity: productData.stock_quantity,
              unit: productData.unit,
              slug: productData.slug,
              variant: variantId && productData.variants ? productData.variants.find((v: any) => v.id === variantId) : null
            },
            variant_id: variantId
          });
        }
        saveGuestCart(newItems);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart');
    }
  };

  const updateQuantity = async (productId: string, quantity: number, variantId?: string) => {
    const qty = Number(quantity);
    if (qty <= 0) {
      await removeFromCart(productId, variantId);
      return;
    }

    try {
      if (user) {
          await endpoints.cart.update({ product_id: productId, quantity: qty, variant_id: variantId });
          await fetchCart();
      } else {
          const newItems = items.map(item => 
              (item.product_id === productId && item.variant_id === variantId) ? { ...item, quantity: qty } : item
          );
          saveGuestCart(newItems);
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const removeFromCart = async (productId: string, variantId?: string) => {
    try {
      if (user) {
        await endpoints.cart.remove(productId, variantId);
        await fetchCart();
      } else {
        const newItems = items.filter(item => !(item.product_id === productId && item.variant_id === variantId));
        saveGuestCart(newItems);
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const clearCart = async () => {
    try {
      if (user) {
        await endpoints.cart.clear();
        await fetchCart();
      } else {
        saveGuestCart([]);
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const value = {
    items,
    loading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotal,
    refreshCart: fetchCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
