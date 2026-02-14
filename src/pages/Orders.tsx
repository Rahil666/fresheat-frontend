import { useState, useEffect } from 'react';
import { Package, ChevronRight, X, CheckCircle, Truck, Clock } from 'lucide-react';
import { endpoints } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

interface OrderItem {
  id: string;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  discount_amount: number;
  coupon_code: string;
  delivery_charge: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  created_at: string;
  expected_delivery_date?: string;
  items?: OrderItem[];
}

interface OrdersProps {
  onNavigate: (page: string) => void;
}

export default function Orders({ onNavigate }: OrdersProps) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await endpoints.orders.getAll();
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderDetails = async (orderId: string) => {
    try {
      const response = await endpoints.orders.getById(orderId);
      setSelectedOrder(response.data);
    } catch (error) {
       console.error('Error fetching order details:', error);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    try {
        await endpoints.orders.cancel(orderId);
        fetchOrders();
        setSelectedOrder(null);
        alert('Order cancelled successfully');
    } catch (error: any) {
        console.error('Failed to cancel order:', error);
        alert('Failed to cancel order: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'confirmed':
      case 'processing':
        return <Package className="w-5 h-5 text-blue-500" />;
      case 'shipped':
        return <Truck className="w-5 h-5 text-indigo-500" />;
      case 'out_for_delivery':
        return <Truck className="w-5 h-5 text-orange-500" />;
      case 'delivered':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'cancelled':
      case 'returned':
        return <X className="w-5 h-5 text-red-500" />;
      default:
        return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-indigo-100 text-indigo-800';
      case 'out_for_delivery':
        return 'bg-orange-100 text-orange-800';
      case 'delivered':
        return 'bg-emerald-100 text-emerald-800';
      case 'cancelled':
      case 'returned':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const OrderTracker = ({ status }: { status: string }) => {
    const steps = [
      { id: 'pending', label: 'Order Placed' },
      { id: 'confirmed', label: 'Confirmed' },
      { id: 'shipped', label: 'Shipped' },
      { id: 'out_for_delivery', label: 'Out for Delivery' },
      { id: 'delivered', label: 'Delivered' }
    ];

    const currentStepIndex = steps.findIndex(step => step.id === status);
    const isCancelled = status === 'cancelled';
    const isReturned = status === 'returned';

    if (isCancelled || isReturned) {
      return (
        <div className="bg-red-50 p-4 rounded-lg flex items-center space-x-3">
          <X className="w-6 h-6 text-red-500" />
          <span className="font-bold text-red-700">This order was {status.toUpperCase()}</span>
        </div>
      );
    }

    return (
      <div className="py-6">
        <div className="relative flex justify-between">
          {/* Progress Line */}
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 -z-10" />
          <div 
            className="absolute top-1/2 left-0 h-1 bg-emerald-500 -translate-y-1/2 -z-10 transition-all duration-500"
            style={{ width: `${(Math.max(0, currentStepIndex) / (steps.length - 1)) * 100}%` }}
          />

          {steps.map((step, index) => {
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;

            return (
              <div key={step.id} className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 ${
                  isCompleted ? 'bg-emerald-500 border-emerald-100 text-white' : 'bg-white border-gray-200 text-gray-400'
                } transition-colors duration-500`}>
                  {isCompleted ? <CheckCircle className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                </div>
                <span className={`text-xs mt-2 font-medium ${isCurrent ? 'text-emerald-600' : 'text-gray-500'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
        
        {/* Expected Delivery Date Alert */}
        {selectedOrder?.expected_delivery_date && status !== 'delivered' && (
             <div className="mt-6 flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl animate-pulse">
                <Truck className="w-6 h-6 text-emerald-600" />
                <div>
                    <p className="text-xs font-black text-emerald-600 uppercase tracking-widest">Expected Delivery</p>
                    <p className="text-sm font-black text-gray-900">
                        {new Date(selectedOrder.expected_delivery_date).toLocaleDateString('en-IN', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                        })}
                    </p>
                </div>
            </div>
        )}
      </div>
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Please sign in to view your orders</p>
          <button
            onClick={() => onNavigate('home')}
            className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-md">
            <Package className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h2>
            <p className="text-gray-600 mb-6">Start shopping to see your orders here</p>
            <button
              onClick={() => onNavigate('products')}
              className="px-8 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{order.order_number}</h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                            order.status || 'pending'
                          )}`}
                        >
                          {(order.status || 'PENDING').toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Placed on {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <button
                      onClick={() => fetchOrderDetails(order.id)}
                      className="flex items-center space-x-2 text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      <span>View Details</span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-6">
                      <div>
                        <p className="text-sm text-gray-600">Total Amount</p>
                        <p className="text-xl font-bold text-gray-900">
                          ₹{order.total_amount.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Payment Method</p>
                        <p className="font-semibold text-gray-900">
                          {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                        </p>
                      </div>
                    </div>
                    {order.status === 'pending' && (
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        className="px-6 py-2 bg-red-100 text-red-600 rounded-lg font-medium hover:bg-red-200 transition"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{selectedOrder.order_number}</h3>
                  <p className="text-sm text-gray-600">
                    {new Date(selectedOrder.created_at).toLocaleString('en-IN')}
                  </p>
                  {selectedOrder.expected_delivery_date && selectedOrder.status !== 'delivered' && (
                    <p className="text-xs font-bold text-emerald-600 mt-1 flex items-center gap-1">
                      <Truck className="w-3 h-3" />
                      Expected: {new Date(selectedOrder.expected_delivery_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  )}
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(
                    selectedOrder.status
                  )}`}
                >
                  {selectedOrder.status.replace(/_/g, ' ').toUpperCase()}
                </span>
              </div>

              <OrderTracker status={selectedOrder.status} />

              <div className="border-t border-gray-200 pt-6">
                <h4 className="font-bold text-gray-900 mb-4">Order Items</h4>
                <div className="space-y-4">
                  {selectedOrder.items?.map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">{item.product_name}</p>
                        <p className="text-sm text-gray-600">
                          ₹{item.product_price.toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold text-gray-900">₹{item.subtotal.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h4 className="font-bold text-gray-900 mb-4">Order Summary</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold text-gray-900">
                      ₹{selectedOrder.subtotal.toFixed(2)}
                    </span>
                  </div>
                  {selectedOrder.discount_amount > 0 && (
                    <div className="flex items-center justify-between text-emerald-600">
                      <span>
                        Discount {selectedOrder.coupon_code && `(${selectedOrder.coupon_code})`}
                      </span>
                      <span className="font-semibold">
                        -₹{selectedOrder.discount_amount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Delivery Charge</span>
                    <span className="font-semibold text-gray-900">
                      {selectedOrder.delivery_charge === 0
                        ? 'FREE'
                        : `₹${selectedOrder.delivery_charge.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xl pt-3 border-t border-gray-200">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="font-bold text-gray-900">
                      ₹{selectedOrder.total_amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">Payment Method</span>
                  <span className="font-semibold text-gray-900">
                    {selectedOrder.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Payment Status</span>
                  <span className="font-semibold text-gray-900">
                    {selectedOrder.payment_status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
