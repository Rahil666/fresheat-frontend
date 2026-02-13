import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { WishlistProvider } from './contexts/WishlistContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Orders from './pages/Orders';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';

import AdminWrapper from './components/AdminWrapper';
import ProductList from './pages/admin/ProductList';
import ProductEditor from './pages/admin/ProductEditor';

type Page = 'home' | 'products' | 'product-detail' | 'cart' | 'checkout' | 'order-success' | 'orders' | 'wishlist' | 'profile' | 'admin-products' | 'admin-product-new' | 'admin-product-edit';


interface PageData {
  slug?: string;
  category?: string;
  orderId?: string;
  orderNumber?: string;
  [key: string]: any; // Allow other properties like product object
}

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [pageData, setPageData] = useState<PageData>({});
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleNavigate = (page: string, data?: unknown) => {
    setCurrentPage(page as Page);
    setPageData((data as PageData) || {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={handleNavigate} />;
      case 'products':
        return (
          <Products
            onNavigate={handleNavigate}
            searchQuery={searchQuery}
            categoryFilter={pageData.category}
          />
        );
      case 'product-detail':
        return <ProductDetail slug={pageData.slug || ''} onNavigate={handleNavigate} />;
      case 'cart':
        return <Cart onNavigate={handleNavigate} />;
      case 'checkout':
        return <Checkout onNavigate={handleNavigate} />;
      case 'order-success':
        return (
          <OrderSuccess
            orderNumber={pageData.orderNumber || ''}
            onNavigate={handleNavigate}
          />
        );
      case 'orders':
        return <Orders onNavigate={handleNavigate} />;
      case 'wishlist':
        return <Wishlist onNavigate={handleNavigate} />;
      case 'profile':
        return <Profile onNavigate={handleNavigate} />;
      case 'admin-products':
        return (
          <AdminWrapper onNavigate={handleNavigate}>
            <ProductList onNavigate={handleNavigate} />
          </AdminWrapper>
        );
      case 'admin-product-new':
        return (
          <AdminWrapper onNavigate={handleNavigate}>
            <ProductEditor onNavigate={handleNavigate} />
          </AdminWrapper>
        );
      case 'admin-product-edit':
        return (
          <AdminWrapper onNavigate={handleNavigate}>
            <ProductEditor product={pageData} onNavigate={handleNavigate} />
          </AdminWrapper>
        );
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <div className="min-h-screen flex flex-col">
            <Header
              onNavigate={handleNavigate}
              currentPage={currentPage}
              onSearch={handleSearch}
            />
            <main className="flex-1">{renderPage()}</main>
            <Footer />
          </div>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
