import { CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface OrderSuccessProps {
  orderNumber: string;
  onNavigate: (page: string) => void;
}

export default function OrderSuccess({ orderNumber, onNavigate }: OrderSuccessProps) {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-emerald-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
          <p className="text-gray-600 mb-6">
            Thank you for your order. Your order has been placed successfully.
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 mb-1">Order Number</p>
            <p className="text-2xl font-bold text-emerald-600">{orderNumber}</p>
          </div>

          <div className="space-y-3">
            {user && (
              <button
                onClick={() => onNavigate('orders')}
                className="w-full py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition"
              >
                View Order Details
              </button>
            )}
            <button
              onClick={() => onNavigate('home')}
              className="w-full py-3 bg-white text-emerald-600 border-2 border-emerald-600 rounded-lg font-semibold hover:bg-emerald-50 transition"
            >
              Continue Shopping
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              You will receive an order confirmation email with details of your order.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
