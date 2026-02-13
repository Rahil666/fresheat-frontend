import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Swal from 'sweetalert2';
import { endpoints } from '../lib/api';
import { useAuth } from './AuthContext';

interface WishlistItem {
  id: string;
  product_id: string;
  product: {
    id: string;
    name: string;
    price: number;
    original_price: number | null;
    discount_percentage: number;
    images: string[];
    stock_quantity: number;
    unit: string;
    slug: string;
  };
}

interface WishlistContextType {
  items: WishlistItem[];
  loading: boolean;
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = async () => {
    if (!user) {
      setItems([]);
      return;
    }

    setLoading(true);
    try {
      const response = await endpoints.wishlist.get();
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [user]);

  const addToWishlist = async (productId: string) => {
    if (!user) {
      Swal.fire({
        title: 'Sign In Required',
        text: 'Please sign in to add items to wishlist',
        icon: 'info',
        confirmButtonColor: '#10b981', // emerald-600
      });
      return;
    }

    try {
      await endpoints.wishlist.add(productId);
      await fetchWishlist();
    } catch (error: any) {
      console.error('Error adding to wishlist:', error);
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.message || 'Failed to add item to wishlist',
        icon: 'error',
        confirmButtonColor: '#10b981',
      });
    }
  };

  const removeFromWishlist = async (productId: string) => {
    if (!user) return;

    try {
      await endpoints.wishlist.remove(productId);
      await fetchWishlist();
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      Swal.fire({
        title: 'Error',
        text: 'Failed to remove item from wishlist',
        icon: 'error',
        confirmButtonColor: '#10b981',
      });
    }
  };

  const isInWishlist = (productId: string) => {
    return items.some((item) => item.product_id === productId);
  };

  const value = {
    items,
    loading,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    refreshWishlist: fetchWishlist,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
