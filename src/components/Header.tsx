import { useState } from 'react';
import { ShoppingCart, Heart, User, Search, Menu, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
  onSearch?: (query: string) => void;
}

export default function Header({ onNavigate, currentPage, onSearch }: HeaderProps) {
  const { user, signOut, isAuthModalOpen, setAuthModalOpen, authModalMode, setAuthModalMode } = useAuth();
  const { cartCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleAuthClick = () => {
    setAuthModalMode('signin');
    setAuthModalOpen(true);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() && onSearch) {
      onSearch(searchQuery.trim());
      onNavigate('products');
    }
  };

  return (
    <>
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <button
                onClick={() => onNavigate('home')}
                className="text-2xl font-bold text-emerald-600 hover:text-emerald-700 transition"
              >
              <img src="/fresheat_greenlogo.png" alt="logo" className="w-30 h-10"/>
              </button>

              <nav className="hidden md:flex space-x-6">
                <button
                  onClick={() => onNavigate('home')}
                  className={`text-sm font-medium transition ${
                    currentPage === 'home' ? 'text-emerald-600' : 'text-gray-700 hover:text-emerald-600'
                  }`}
                >
                  Home
                </button>
                <button
                  onClick={() => onNavigate('products')}
                  className={`text-sm font-medium transition ${
                    currentPage === 'products' ? 'text-emerald-600' : 'text-gray-700 hover:text-emerald-600'
                  }`}
                >
                  Products
                </button>
                {user && (
                  <button
                    onClick={() => onNavigate('orders')}
                    className={`text-sm font-medium transition ${
                      currentPage === 'orders' ? 'text-emerald-600' : 'text-gray-700 hover:text-emerald-600'
                    }`}
                  >
                    Orders
                  </button>
                )}
              </nav>
            </div>

            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </form>

            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <button
                    onClick={() => onNavigate('wishlist')}
                    className="p-2 text-gray-700 hover:text-emerald-600 transition relative"
                  >
                    <Heart className="w-6 h-6" />
                    {wishlistItems.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {wishlistItems.length}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => onNavigate('cart')}
                    className="p-2 text-gray-700 hover:text-emerald-600 transition relative"
                  >
                    <ShoppingCart className="w-6 h-6" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => onNavigate('profile')}
                    className="p-2 text-gray-700 hover:text-emerald-600 transition"
                  >
                    <User className="w-6 h-6" />
                  </button>
                </>
              ) : (
                <button
                  onClick={handleAuthClick}
                  className="hidden md:block px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition"
                >
                  Sign In
                </button>
              )}
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="md:hidden p-2 text-gray-700"
              >
                {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {showMobileMenu && (
          <div className="md:hidden border-t border-gray-200 py-4 px-4 space-y-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </form>
            <nav className="flex flex-col space-y-2">
              <button
                onClick={() => {
                  onNavigate('home');
                  setShowMobileMenu(false);
                }}
                className="text-left py-2 text-gray-700 hover:text-emerald-600 transition"
              >
                Home
              </button>
              <button
                onClick={() => {
                  onNavigate('products');
                  setShowMobileMenu(false);
                }}
                className="text-left py-2 text-gray-700 hover:text-emerald-600 transition"
              >
                Products
              </button>
              {user ? (
                <>
                  <button
                    onClick={() => {
                      onNavigate('orders');
                      setShowMobileMenu(false);
                    }}
                    className="text-left py-2 text-gray-700 hover:text-emerald-600 transition"
                  >
                    Orders
                  </button>
                  <button
                    onClick={() => {
                      signOut();
                      setShowMobileMenu(false);
                    }}
                    className="text-left py-2 text-red-600 hover:text-red-700 transition"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    handleAuthClick();
                    setShowMobileMenu(false);
                  }}
                  className="text-left py-2 text-emerald-600 hover:text-emerald-700 transition font-medium"
                >
                  Sign In
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      {isAuthModalOpen && (
        <AuthModal
          mode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onToggleMode={() => setAuthModalMode(authModalMode === 'signin' ? 'signup' : 'signin')}
        />
      )}
    </>
  );
}
