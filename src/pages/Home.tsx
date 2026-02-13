import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { endpoints } from '../lib/api';
import ProductCard from '../components/ProductCard';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  original_price: number | null;
  discount_percentage: number;
  images: string[];
  stock_quantity: number;
  unit: string;
  is_featured: boolean;
  is_new: boolean;
  is_trending: boolean;
}

interface HomeProps {
  onNavigate: (page: string, data?: unknown) => void;
}

const banners = [
  {
    title: 'Fresh Vegetables & Fruits',
    subtitle: 'Get up to 30% off on fresh produce',
    image: 'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=1920',
    color: 'from-emerald-600 to-teal-700',
  },
  {
    title: 'Organic Products',
    subtitle: 'Chemical-free & 100% natural',
    image: 'https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg?auto=compress&cs=tinysrgb&w=1920',
    color: 'from-green-600 to-emerald-700',
  },
  {
    title: 'Daily Essentials',
    subtitle: 'Everything you need delivered fast',
    image: 'https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg?auto=compress&cs=tinysrgb&w=1920',
    color: 'from-blue-600 to-cyan-700',
  },
];

export default function Home({ onNavigate }: HomeProps) {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetchCategories();
    fetchProducts();

    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await endpoints.categories.getAll();
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const [featured, newArrivals, trending] = await Promise.all([
        endpoints.products.getAll({ featured: true }),
        endpoints.products.getAll({ is_new: true }),
        endpoints.products.getAll({ is_trending: true })
      ]);

      setFeaturedProducts(featured.data.slice(0, 8));
      setNewProducts(newArrivals.data.slice(0, 8));
      setTrendingProducts(trending.data.slice(0, 8));
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const nextBanner = () => {
    setCurrentBanner((prev) => (prev + 1) % banners.length);
  };

  const prevBanner = () => {
    setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-[500px] overflow-hidden">
        {banners.map((banner, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentBanner ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent z-10" />
            <img
              src={banner.image}
              alt={banner.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 z-20 flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-2xl">
                  <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 animate-fade-in">
                    {banner.title}
                  </h1>
                  <p className="text-xl text-white mb-8">{banner.subtitle}</p>
                  <button
                    onClick={() => onNavigate('products')}
                    className="px-8 py-4 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition flex items-center space-x-2 group"
                  >
                    <span>Shop Now</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={prevBanner}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition"
        >
          <ChevronLeft className="w-6 h-6 text-gray-900" />
        </button>
        <button
          onClick={nextBanner}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition"
        >
          <ChevronRight className="w-6 h-6 text-gray-900" />
        </button>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentBanner(index)}
              className={`w-3 h-3 rounded-full transition ${
                index === currentBanner ? 'bg-white scale-125' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onNavigate('products', { category: category.slug })}
              className="group"
            >
              <div className="aspect-square rounded-2xl overflow-hidden mb-3 bg-gray-200 shadow-md group-hover:shadow-xl transition">
                <img
                  src={category.image_url}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
              </div>
              <h3 className="text-center font-semibold text-gray-900 group-hover:text-emerald-600 transition">
                {category.name}
              </h3>
            </button>
          ))}
        </div>
      </div>

      {featuredProducts.length > 0 && (
        <div className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Featured Products</h2>
              <button
                onClick={() => onNavigate('products')}
                className="text-emerald-600 hover:text-emerald-700 font-semibold flex items-center space-x-2"
              >
                <span>View All</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        </div>
      )}

      {newProducts.length > 0 && (
        <div className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">New Arrivals</h2>
              <button
                onClick={() => onNavigate('products')}
                className="text-emerald-600 hover:text-emerald-700 font-semibold flex items-center space-x-2"
              >
                <span>View All</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {newProducts.map((product) => (
                <ProductCard key={product.id} product={product} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        </div>
      )}

      {trendingProducts.length > 0 && (
        <div className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Trending Now</h2>
              <button
                onClick={() => onNavigate('products')}
                className="text-emerald-600 hover:text-emerald-700 font-semibold flex items-center space-x-2"
              >
                <span>View All</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
