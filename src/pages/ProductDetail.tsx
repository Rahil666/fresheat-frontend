import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { ShoppingCart, Heart, Minus, Plus, Star, ShieldCheck, Truck, RefreshCw, ChevronLeft } from 'lucide-react';
import { endpoints } from '../lib/api';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';

interface Variant {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
  image_url?: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  original_price: number | null;
  discount_percentage: number;
  images: string[];
  variants?: Variant[];
  stock_quantity: number;
  unit: string;
  brand: string;
}

interface ProductDetailProps {
  slug: string;
  onNavigate: (page: string, data?: unknown) => void;
}

export default function ProductDetail({ slug, onNavigate }: ProductDetailProps) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await endpoints.products.getBySlug(slug);
      const productData = response.data;
      setProduct(productData);
      
      // Select first variant by default if exists
      if (productData.variants && productData.variants.length > 0) {
        setSelectedVariant(productData.variants[0]);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (product) {
      setAddingToCart(true);
      try {
        await addToCart(product.id, quantity, product, false, selectedVariant?.id);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
      } finally {
        setAddingToCart(false);
      }
    }
  };

  const handleBuyNow = async () => {
    if (product) {
      setAddingToCart(true);
      try {
        await addToCart(product.id, quantity, product, false, selectedVariant?.id);
        onNavigate('cart');
      } finally {
        setAddingToCart(false);
      }
    }
  };

  const handleWishlistToggle = () => {
    if (!user) {
      Swal.fire({
        title: 'Sign In Required',
        text: 'Please sign in to add items to wishlist',
        icon: 'info',
        confirmButtonColor: '#10b981',
      });
      return;
    }
    if (product) {
      if (isInWishlist(product.id)) {
        removeFromWishlist(product.id);
      } else {
        addToWishlist(product.id);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Product not found</h2>
          <button
            onClick={() => onNavigate('products')}
            className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);
  const inStock = product.stock_quantity > 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => onNavigate('products')}
          className="flex items-center space-x-2 text-gray-600 hover:text-emerald-600 mb-6 transition"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back to Products</span>
        </button>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8 p-8">
            <div>
              <div className="aspect-square rounded-xl overflow-hidden mb-4 bg-gray-100">
                <img
                  src={selectedVariant && selectedVariant.image_url 
                    ? `http://localhost:5000/uploads/${selectedVariant.image_url}` 
                    : (product.images && product.images.length > 0)
                      ? `http://localhost:5000/uploads/${product.images[selectedImage]}` 
                      : 'https://via.placeholder.com/600'}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {(!selectedVariant || !selectedVariant.image_url) && product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition ${
                        selectedImage === index ? 'border-emerald-600' : 'border-transparent'
                      }`}
                    >
                      <img 
                        src={`http://localhost:5000/uploads/${image}`} 
                        alt={`${product.name} ${index + 1}`} 
                        className="w-full h-full object-cover" 
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <div className="mb-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                <p className="text-gray-600">{product.brand}</p>
              </div>

              <div className="mb-6">
                <div className="flex items-baseline space-x-3 mb-2">
                  <span className="text-4xl font-bold text-gray-900">
                    ₹{(selectedVariant ? selectedVariant.price : product.price).toFixed(2)}
                  </span>
                  {product.original_price && product.original_price > (selectedVariant ? selectedVariant.price : product.price) && (
                    <>
                      <span className="text-xl text-gray-500 line-through">
                        ₹{product.original_price.toFixed(2)}
                      </span>
                      <span className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-sm font-bold">
                        {product.discount_percentage}% OFF
                      </span>
                    </>
                  )}
                </div>
                {selectedVariant ? (
                     <p className="text-gray-600">Size: {selectedVariant.name}</p>
                ) : (
                     <p className="text-gray-600">Price per {product.unit}</p>
                )}
              </div>

              {/* Variant Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="mb-6">
                  <label className="block text-gray-700 font-medium mb-3">Select Size/Variant:</label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-4 py-2 rounded-lg border-2 transition ${
                          selectedVariant?.id === variant.id
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-700 font-medium'
                            : 'border-gray-200 text-gray-600 hover:border-emerald-300'
                        }`}
                      >
                        {variant.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-6">
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
              </div>

              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 font-medium">Availability:</span>
                  {inStock ? (
                    <span className="text-emerald-600 font-semibold">
                      In Stock ({product.stock_quantity} available)
                    </span>
                  ) : (
                    <span className="text-red-600 font-semibold">Out of Stock</span>
                  )}
                </div>
              </div>

              {inStock && (
                <div className="mb-6">
                  <label className="block text-gray-700 font-medium mb-3">Quantity:</label>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <span className="text-2xl font-semibold w-16 text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                      className="p-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex space-x-4 mb-4">
                <button
                  onClick={handleAddToCart}
                  disabled={!inStock || addingToCart}
                  className="flex-1 py-4 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition flex items-center justify-center space-x-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {addingToCart ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" />
                      <span>{showSuccess ? 'Added!' : 'Add to Cart'}</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={addingToCart}
                  className="flex-1 py-4 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition disabled:bg-gray-400"
                >
                  {addingToCart ? 'Processing...' : 'Buy Now'}
                </button>
                
                <button
                  onClick={handleWishlistToggle}
                  className={`p-4 rounded-lg border-2 transition ${
                    inWishlist
                      ? 'bg-red-500 border-red-500 text-white'
                      : 'border-gray-300 text-gray-600 hover:border-red-500 hover:text-red-500'
                  }`}
                >
                  <Heart className={`w-6 h-6 ${inWishlist ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
