import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';

interface WishlistProps {
  onNavigate: (page: string, data?: unknown) => void;
}

export default function Wishlist({ onNavigate }: WishlistProps) {
  const { items, removeFromWishlist, loading } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = (productId: string) => {
    addToCart(productId);
  };

  const handleRemove = (productId: string) => {
    removeFromWishlist(productId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading wishlist...</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Heart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
          <p className="text-gray-600 mb-8">Save your favorite items here!</p>
          <button
            onClick={() => onNavigate('products')}
            className="px-8 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
          <p className="text-gray-600">{items.length} items</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group"
            >
              <div
                onClick={() => onNavigate('product-detail', { slug: item.product.slug })}
                className="cursor-pointer"
              >
                <div className="relative aspect-square overflow-hidden bg-gray-100">
                  <img
                    // src={item.product.images[0] || 'https://via.placeholder.com/400'}
                          src={item.product?.images?.[0] ? `http://localhost:5000/uploads/${item.product.images[0]}` : 'https://via.placeholder.com/150'}

                    alt={item.product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  />
                  {item.product.discount_percentage > 0 && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                      {item.product.discount_percentage}% OFF
                    </div>
                  )}
                  {item.product.stock_quantity === 0 && (
                    <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                      <span className="text-white font-bold text-lg">Out of Stock</span>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition">
                    {item.product.name}
                  </h3>

                  <div className="flex items-baseline space-x-2 mb-3">
                    <span className="text-2xl font-bold text-gray-900">
                      ₹{item.product.price.toFixed(2)}
                    </span>
                    {item.product.original_price && item.product.original_price > item.product.price && (
                      <span className="text-sm text-gray-500 line-through">
                        ₹{item.product.original_price.toFixed(2)}
                      </span>
                    )}
                    <span className="text-sm text-gray-600">/{item.product.unit}</span>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 flex space-x-2">
                <button
                  onClick={() => handleAddToCart(item.product_id)}
                  disabled={item.product.stock_quantity === 0}
                  className="flex-1 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition flex items-center justify-center space-x-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span className="text-sm">Add to Cart</span>
                </button>
                <button
                  onClick={() => handleRemove(item.product_id)}
                  className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
