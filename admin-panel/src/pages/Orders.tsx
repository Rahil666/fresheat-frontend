import { useState, useEffect } from 'react';
import { Search, Eye, CheckCircle, XCircle, Clock, Truck, Trash2, ShoppingBag, DollarSign, Printer, Edit, Plus, Save } from 'lucide-react';
import { endpoints } from '../lib/api';
import Swal from 'sweetalert2';

interface OrderItem {
    id: string;
    product_name: string;
    variant_name?: string;
    quantity: number;
    product_price: number;
    subtotal: number;
}

interface Order {
    id: string;
    order_number: string;
    created_at: string;
    status: string;
    payment_status: string;
    payment_method: string;
    total_amount: number;
    items: OrderItem[];
    history?: {
        status: string;
        created_at: string;
        notes?: string;
    }[];
    customer: {
        name: string;
        email: string;
    };
    address?: {
        full_name: string;
        phone: string;
        address_line1: string;
        address_line2?: string;
        city: string;
        state: string;
        postal_code: string;
    };
    notes?: string;
    expected_delivery_date?: string;
}

export default function Orders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    // Shipping Edit State
    const [isEditingAddress, setIsEditingAddress] = useState(false);
    const [editAddress, setEditAddress] = useState<any>(null);

    // Manual Order State
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [allProducts, setAllProducts] = useState<any[]>([]);
    const [newOrder, setNewOrder] = useState({
        guest_email: '',
        customer_name: '',
        items: [] as any[],
        shipping_address: {
            full_name: '',
            phone: '',
            address_line1: '',
            city: '',
            state: 'Maharashtra',
            postal_code: '',
            country: 'India'
        },
        payment_method: 'cod' as const,
        payment_status: 'pending' as const,
        notes: ''
    });

    useEffect(() => {
        fetchOrders();
        fetchAllProducts();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await endpoints.orders.getAll();
            setOrders(response.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
            Swal.fire('Error', 'Failed to fetch orders', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchAllProducts = async () => {
        try {
            const res = await endpoints.products.getAll();
            setAllProducts(res.data);
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const handleStatusUpdate = async (id: string, newStatus: string) => {
        try {
            await endpoints.orders.updateStatus(id, newStatus);
            // Optimistic update
            setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
            if (selectedOrder && selectedOrder.id === id) {
                setSelectedOrder({ ...selectedOrder, status: newStatus });
            }
            Swal.fire({
                title: 'Updated!',
                text: `Order status updated to ${newStatus}`,
                icon: 'success',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2000
            });
        } catch (error) {
            Swal.fire('Error', 'Failed to update status', 'error');
        }
    };

    const handleCreateManualOrder = async () => {
        if (!newOrder.guest_email || newOrder.items.length === 0) {
            return Swal.fire('Error', 'Please enter email and add items', 'error');
        }
        try {
            const subtotal = newOrder.items.reduce((acc, item) => acc + (item.product_price * item.quantity), 0);
            const orderData = {
                ...newOrder,
                subtotal,
                total_amount: subtotal,
                delivery_charge: 0,
                discount_amount: 0
            };
            
            await endpoints.orders.create(orderData);
            Swal.fire('Success', 'Manual order created successfully', 'success');
            setIsCreateModalOpen(false);
            fetchOrders();
            // Reset form
            setNewOrder({
                guest_email: '',
                customer_name: '',
                items: [],
                shipping_address: {
                    full_name: '',
                    phone: '',
                    address_line1: '',
                    city: '',
                    state: 'Maharashtra',
                    postal_code: '',
                    country: 'India'
                },
                payment_method: 'cod',
                payment_status: 'pending',
                notes: ''
            });
        } catch (error) {
            Swal.fire('Error', 'Failed to create manual order', 'error');
        }
    };

    const handlePaymentStatusUpdate = async (id: string, newStatus: string) => {
        try {
            await endpoints.orders.updatePaymentStatus(id, newStatus);
            setOrders(orders.map(o => o.id === id ? { ...o, payment_status: newStatus } : o));
             if (selectedOrder && selectedOrder.id === id) {
                setSelectedOrder({ ...selectedOrder, payment_status: newStatus });
            }
             Swal.fire({
                title: 'Updated!',
                text: `Payment status updated to ${newStatus}`,
                icon: 'success',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2000
            });
        } catch (error) {
            Swal.fire('Error', 'Failed to update payment status', 'error');
        }
    };

    const handleDeleteOrder = async (id: string) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "This order will be permanently deleted!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await endpoints.orders.delete(id);
                setOrders(orders.filter(o => o.id !== id));
                if (selectedOrder?.id === id) {
                    setIsDetailsOpen(false);
                    setSelectedOrder(null);
                }
                Swal.fire('Deleted!', 'Order has been deleted.', 'success');
            } catch (error) {
                Swal.fire('Error', 'Failed to delete order', 'error');
            }
        }
    };

    const handleUpdateOrderDetails = async () => {
        if (!selectedOrder || !editAddress) return;
        try {
            await endpoints.orders.updateDetails(selectedOrder.id, {
                shipping_address: editAddress,
                notes: selectedOrder.notes
            });
            
            setOrders(orders.map(o => o.id === selectedOrder.id ? { ...o, address: editAddress } : o));
            setSelectedOrder({ ...selectedOrder, address: editAddress });
            setIsEditingAddress(false);
            
            Swal.fire({
                title: 'Updated!',
                text: 'Order shipping details updated',
                icon: 'success',
                timer: 2000,
                toast: true,
                position: 'top-end'
            });
        } catch (error) {
            Swal.fire('Error', 'Failed to update order details', 'error');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'confirmed': return 'bg-blue-100 text-blue-800';
            case 'processing': return 'bg-indigo-100 text-indigo-800';
            case 'shipped': return 'bg-purple-100 text-purple-800';
            case 'out_for_delivery': return 'bg-orange-100 text-orange-800';
            case 'delivered': return 'bg-green-100 text-green-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            case 'returned': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPaymentStatusColor = (status: string) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'failed': return 'bg-red-100 text-red-800';
            case 'refunded': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesSearch = 
            order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customer.email.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        
        return matchesSearch && matchesStatus;
    });

    const stats = {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        delivered: orders.filter(o => o.status === 'delivered').length,
        revenue: orders.reduce((acc, o) => acc + (o.payment_status === 'paid' ? o.total_amount : 0), 0)
    };

    const OrderTracker = ({ status }: { status: string }) => {
        const steps = [
            { id: 'pending', label: 'Placed' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'shipped', label: 'Shipped' },
            { id: 'out_for_delivery', label: 'Out' },
            { id: 'delivered', label: 'Delivered' }
        ];

        const currentStepIndex = steps.findIndex(step => step.id === status);
        const isCancelled = status === 'cancelled';
        const isReturned = status === 'returned';

        if (isCancelled || isReturned) {
            return (
                <div className="bg-red-50 p-3 rounded-lg flex items-center space-x-2 mb-6">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span className="font-bold text-red-700">ORDER {status.toUpperCase()}</span>
                </div>
            );
        }

        return (
            <div className="mb-8 px-2">
                <div className="relative flex justify-between">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -translate-y-1/2 -z-10" />
                    <div 
                        className="absolute top-1/2 left-0 h-0.5 bg-emerald-500 -translate-y-1/2 -z-10 transition-all duration-500"
                        style={{ width: `${(Math.max(0, currentStepIndex) / (steps.length - 1)) * 100}%` }}
                    />

                    {steps.map((step, index) => {
                        const isCompleted = index <= currentStepIndex;
                        const isCurrent = index === currentStepIndex;

                        return (
                            <div key={step.id} className="flex flex-col items-center">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                                    isCompleted ? 'bg-emerald-500 border-emerald-200 text-white' : 'bg-white border-gray-300 text-gray-400'
                                } transition-colors duration-500`}>
                                    {isCompleted ? <CheckCircle className="w-3 h-3" /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                                </div>
                                <span className={`text-[10px] mt-1 font-bold ${isCurrent ? 'text-emerald-600' : 'text-gray-500'}`}>
                                    {step.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
                {selectedOrder?.expected_delivery_date && (
                    <div className="mt-4 text-center">
                        <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-100 italic animate-pulse">
                            Expected Delivery: {new Date(selectedOrder.expected_delivery_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="p-6">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-gray-800">Order Management</h1>
                    {/* Add Button could go here or next to search */}
                </div>
                <div className="flex gap-4 w-full sm:w-auto">
                    <button 
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-emerald-700 transition shadow-lg shadow-emerald-100 whitespace-nowrap"
                    >
                        <Plus className="w-5 h-5" /> CREATE ORDER
                    </button>
                    <div className="relative flex-1 sm:flex-none">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search orders..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none w-full sm:w-64"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="returned">Returned</option>
                    </select>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                    <div className="bg-blue-100 p-3 rounded-lg"><ShoppingBag className="w-6 h-6 text-blue-600" /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Orders</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                    <div className="bg-yellow-100 p-3 rounded-lg"><Clock className="w-6 h-6 text-yellow-600" /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Pending</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                    <div className="bg-green-100 p-3 rounded-lg"><CheckCircle className="w-6 h-6 text-green-600" /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Delivered</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.delivered}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
                    <div className="bg-emerald-100 p-3 rounded-lg"><DollarSign className="w-6 h-6 text-emerald-600" /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
                        <p className="text-2xl font-bold text-gray-900">₹{stats.revenue.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-4 text-center">
                                        <div className="flex justify-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                                        No orders found
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-emerald-600">
                                            #{order.order_number}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(order.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{order.customer.name}</div>
                                            <div className="text-sm text-gray-500">{order.customer.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 line-clamp-1 max-w-[200px]">
                                                {order.items.map(i => `${i.product_name} x${i.quantity}`).join(', ')}
                                            </div>
                                            <div className="text-xs text-gray-500">{order.items.length} item(s)</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                                                {order.status.replace(/_/g, ' ').toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getPaymentStatusColor(order.payment_status || 'pending')}`}>
                                                {(order.payment_status || 'pending').toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            ₹{Number(order.total_amount).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end space-x-2">
                                                <button
                                                    onClick={() => {
                                                        setSelectedOrder(order);
                                                        setIsDetailsOpen(true);
                                                    }}
                                                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                                                    title="View Details"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteOrder(order.id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                                    title="Delete Order"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Order Details Modal */}
            {isDetailsOpen && selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center bg-gray-50">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Order #{selectedOrder.order_number}</h2>
                                <p className="text-xs text-gray-500">ID: {selectedOrder.id}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={() => window.print()}
                                    className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                    title="Print Order"
                                >
                                    <Printer className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => handleDeleteOrder(selectedOrder.id)}
                                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition"
                                    title="Delete Order"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                                <button 
                                    onClick={() => setIsDetailsOpen(false)}
                                    className="text-gray-500 hover:text-gray-700 p-1 hover:bg-gray-200 rounded-full transition"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>
                        </div>
                        
                        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Left Column: Details & Items */}
                            <div className="space-y-6">
                                <OrderTracker status={selectedOrder.status} />

                                <div>
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Order Items</h3>
                                    <div className="space-y-3">
                                        {selectedOrder.items.map((item) => (
                                            <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                                                <div>
                                                    <p className="font-bold text-gray-900">{item.product_name}</p>
                                                    {item.variant_name && (
                                                      <p className="text-xs text-emerald-600 font-medium">Variant: {item.variant_name}</p>
                                                    )}
                                                    <p className="text-xs text-gray-500 font-medium">₹{item.product_price} x {item.quantity}</p>
                                                </div>
                                                <p className="font-bold text-gray-900">₹{Number(item.subtotal).toFixed(2)}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center text-lg font-black text-emerald-700">
                                        <span>Total Amount</span>
                                        <span>₹{Number(selectedOrder.total_amount).toFixed(2)}</span>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Customer & Shipping</h3>
                                        {!isEditingAddress ? (
                                            <button 
                                                onClick={() => {
                                                    setIsEditingAddress(true);
                                                    setEditAddress({ ...selectedOrder.address });
                                                }}
                                                className="text-xs font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                                            >
                                                <Edit className="w-3 h-3" /> EDIT
                                            </button>
                                        ) : (
                                            <div className="flex gap-2">
                                                 <button 
                                                    onClick={handleUpdateOrderDetails}
                                                    className="text-xs font-black text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                                >
                                                    <Save className="w-3 h-3" /> SAVE
                                                </button>
                                                <button 
                                                    onClick={() => setIsEditingAddress(false)}
                                                    className="text-xs font-black text-red-600 hover:text-red-700"
                                                >
                                                    CANCEL
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <div className="bg-gray-50 p-4 rounded-xl space-y-3 border border-gray-100">
                                        <div>
                                            <p className="text-xs text-gray-500 font-medium uppercase">Customer</p>
                                            <p className="font-bold text-gray-900">{selectedOrder.customer.name}</p>
                                            <p className="text-sm text-gray-600">{selectedOrder.customer.email}</p>
                                        </div>

                                        {isEditingAddress ? (
                                            <div className="space-y-3 pt-3 border-t border-gray-200">
                                                <input 
                                                    type="text" 
                                                    value={editAddress?.full_name || ''} 
                                                    onChange={e => setEditAddress({ ...editAddress, full_name: e.target.value })}
                                                    placeholder="Full Name"
                                                    className="w-full px-3 py-2 text-sm border rounded-lg"
                                                />
                                                <input 
                                                    type="text" 
                                                    value={editAddress?.phone || ''} 
                                                    onChange={e => setEditAddress({ ...editAddress, phone: e.target.value })}
                                                    placeholder="Phone"
                                                    className="w-full px-3 py-2 text-sm border rounded-lg"
                                                />
                                                <input 
                                                    type="text" 
                                                    value={editAddress?.address_line1 || ''} 
                                                    onChange={e => setEditAddress({ ...editAddress, address_line1: e.target.value })}
                                                    placeholder="Address Line 1"
                                                    className="w-full px-3 py-2 text-sm border rounded-lg"
                                                />
                                                <div className="grid grid-cols-2 gap-2">
                                                    <input 
                                                        type="text" 
                                                        value={editAddress?.city || ''} 
                                                        onChange={e => setEditAddress({ ...editAddress, city: e.target.value })}
                                                        placeholder="City"
                                                        className="px-3 py-2 text-sm border rounded-lg"
                                                    />
                                                    <input 
                                                        type="text" 
                                                        value={editAddress?.postal_code || ''} 
                                                        onChange={e => setEditAddress({ ...editAddress, postal_code: e.target.value })}
                                                        placeholder="Pincode"
                                                        className="px-3 py-2 text-sm border rounded-lg"
                                                    />
                                                </div>
                                            </div>
                                        ) : selectedOrder.address && (
                                            <div className="pt-3 border-t border-gray-200">
                                                <p className="text-xs text-gray-500 font-medium uppercase mb-1">Shipping Address</p>
                                                <p className="text-sm font-bold text-gray-800">{selectedOrder.address.full_name}</p>
                                                <p className="text-sm text-gray-600 leading-relaxed">
                                                    {selectedOrder.address.address_line1}
                                                    {selectedOrder.address.address_line2 && `, ${selectedOrder.address.address_line2}`}<br />
                                                    {selectedOrder.address.city}, {selectedOrder.address.state} - {selectedOrder.address.postal_code}
                                                </p>
                                                <div className="flex items-center space-x-2 mt-2 text-emerald-600">
                                                    <Truck className="w-4 h-4" />
                                                    <span className="text-sm font-bold">{selectedOrder.address.phone}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Status Management */}
                            <div className="space-y-6">
                                {selectedOrder.status === 'pending' && (
                                    <button
                                        onClick={() => handleStatusUpdate(selectedOrder.id, 'confirmed')}
                                        className="w-full bg-emerald-600 text-white font-black py-4 rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition flex items-center justify-center gap-2 mb-2"
                                    >
                                        <CheckCircle className="w-5 h-5" /> CONFIRM THIS ORDER
                                    </button>
                                )}

                                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 shadow-sm">
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Set Status</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        {['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'].map((status) => (
                                            <button
                                                key={status}
                                                onClick={() => handleStatusUpdate(selectedOrder.id, status)}
                                                className={`text-center px-2 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-tight transition border ${
                                                    selectedOrder.status === status
                                                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-md'
                                                        : 'bg-white border-gray-200 hover:border-emerald-300 text-gray-700'
                                                }`}
                                            >
                                                {status.replace(/_/g, ' ')}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 shadow-sm">
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Set Payment</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        {['pending', 'paid', 'failed', 'refunded'].map((status) => (
                                            <button
                                                key={status}
                                                onClick={() => handlePaymentStatusUpdate(selectedOrder.id, status)}
                                                className={`px-3 py-2.5 rounded-lg text-[10px] font-black uppercase transition border ${
                                                    selectedOrder.payment_status === status
                                                        ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                                                        : 'bg-white border-gray-200 hover:border-blue-300 text-gray-700'
                                                }`}
                                            >
                                                {status}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="mt-4 p-3 bg-white rounded-lg border border-gray-100 italic text-xs text-gray-500 text-center">
                                        Method: {selectedOrder.payment_method.toUpperCase()}
                                    </div>
                                </div>

                                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 shadow-sm">
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Schedule Delivery</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <input 
                                                type="date" 
                                                className="flex-1 px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                                                value={selectedOrder.expected_delivery_date?.split('T')[0] || ''}
                                                onChange={async (e) => {
                                                    const date = e.target.value;
                                                    try {
                                                        await endpoints.orders.updateDetails(selectedOrder.id, { expected_delivery_date: date });
                                                        setSelectedOrder({ ...selectedOrder, expected_delivery_date: date });
                                                        setOrders(orders.map(o => o.id === selectedOrder.id ? { ...o, expected_delivery_date: date } : o));
                                                        Swal.fire({
                                                            title: 'Scheduled!',
                                                            text: `Delivery expected on ${date}`,
                                                            icon: 'success',
                                                            toast: true,
                                                            position: 'top-end',
                                                            timer: 2000,
                                                            showConfirmButton: false
                                                        });
                                                    } catch (err) {
                                                        Swal.fire('Error', 'Failed to update delivery date', 'error');
                                                    }
                                                }}
                                            />
                                        </div>
                                        <p className="text-[10px] text-gray-500 italic">This date will be visible to the customer in their order tracking page.</p>
                                    </div>
                                </div>

                                {/* Status Logs */}
                                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 shadow-sm">
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Status Logs</h3>
                                    <div className="space-y-4">
                                        {selectedOrder.history && selectedOrder.history.length > 0 ? (
                                            selectedOrder.history.map((log, idx) => (
                                                <div key={idx} className="flex gap-3">
                                                    <div className="flex flex-col items-center">
                                                        <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5" />
                                                        {idx !== selectedOrder.history!.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 my-1" />}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-bold text-gray-900 uppercase">{log.status.replace(/_/g, ' ')}</p>
                                                        <p className="text-[10px] text-gray-500">{new Date(log.created_at).toLocaleString()}</p>
                                                        {log.notes && <p className="text-[10px] text-gray-400 italic">"{log.notes}"</p>}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-xs text-gray-400 text-center py-4 italic">No logs available</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Create Manual Order Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-in zoom-in duration-300">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900">Create Manual Order</h2>
                                    <p className="text-gray-500">Add a new order directly to the system</p>
                                </div>
                                <button onClick={() => setIsCreateModalOpen(false)} className="bg-gray-100 p-2 hover:bg-gray-200 rounded-full transition"><XCircle className="w-6 h-6 text-gray-500" /></button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Left: Customer & Address */}
                                <div className="space-y-6">
                                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Customer Info</h3>
                                        <div className="space-y-4">
                                            <input 
                                                type="email" 
                                                placeholder="Customer Email"
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                                                value={newOrder.guest_email}
                                                onChange={e => setNewOrder({...newOrder, guest_email: e.target.value})}
                                            />
                                            <input 
                                                type="text" 
                                                placeholder="Customer Name"
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                                                value={newOrder.customer_name}
                                                onChange={e => setNewOrder({...newOrder, customer_name: e.target.value})}
                                            />
                                        </div>
                                    </div>

                                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Shipping Address</h3>
                                        <div className="grid grid-cols-1 gap-4">
                                            <input 
                                                type="text" placeholder="Full Name" 
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                                                value={newOrder.shipping_address.full_name}
                                                onChange={e => setNewOrder({...newOrder, shipping_address: {...newOrder.shipping_address, full_name: e.target.value}})}
                                            />
                                            <input 
                                                type="text" placeholder="Phone Number" 
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                                                value={newOrder.shipping_address.phone}
                                                onChange={e => setNewOrder({...newOrder, shipping_address: {...newOrder.shipping_address, phone: e.target.value}})}
                                            />
                                            <textarea 
                                                placeholder="Address Line 1" 
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                                                value={newOrder.shipping_address.address_line1}
                                                onChange={e => setNewOrder({...newOrder, shipping_address: {...newOrder.shipping_address, address_line1: e.target.value}})}
                                            />
                                            <div className="grid grid-cols-2 gap-4">
                                                <input 
                                                    type="text" placeholder="City" 
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                                                    value={newOrder.shipping_address.city}
                                                    onChange={e => setNewOrder({...newOrder, shipping_address: {...newOrder.shipping_address, city: e.target.value}})}
                                                />
                                                <input 
                                                    type="text" placeholder="Postal Code" 
                                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                                                    value={newOrder.shipping_address.postal_code}
                                                    onChange={e => setNewOrder({...newOrder, shipping_address: {...newOrder.shipping_address, postal_code: e.target.value}})}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Items Selection */}
                                <div className="space-y-6">
                                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Select Items</h3>
                                        <select 
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition mb-4"
                                            onChange={(e) => {
                                                const product = allProducts.find(p => p.id === e.target.value);
                                                if(product) {
                                                    setNewOrder({
                                                        ...newOrder,
                                                        items: [...newOrder.items, { product_id: product.id, product_name: product.name, product_price: product.price, quantity: 1 }]
                                                    });
                                                }
                                            }}
                                            value=""
                                        >
                                            <option value="">Choose a product...</option>
                                            {allProducts.map(p => (
                                                <option key={p.id} value={p.id}>{p.name} - ₹{p.price}</option>
                                            ))}
                                        </select>

                                        <div className="space-y-3 max-h-60 overflow-y-auto">
                                            {newOrder.items.length > 0 ? newOrder.items.map((item, idx) => (
                                                <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                                                    <div>
                                                        <p className="text-sm font-bold text-gray-900">{item.product_name}</p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <input 
                                                                type="number" 
                                                                min="1"
                                                                value={item.quantity}
                                                                onChange={(e) => {
                                                                    const updatedItems = [...newOrder.items];
                                                                    updatedItems[idx].quantity = parseInt(e.target.value) || 1;
                                                                    setNewOrder({...newOrder, items: updatedItems});
                                                                }}
                                                                className="w-12 px-1 py-0.5 border rounded text-center text-xs"
                                                            />
                                                            <span className="text-xs text-gray-500">x ₹{item.product_price}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2">
                                                        <span className="text-sm font-bold text-gray-900">₹{(item.product_price * item.quantity).toFixed(2)}</span>
                                                        <button 
                                                            onClick={() => {
                                                                const updatedItems = [...newOrder.items];
                                                                updatedItems.splice(idx, 1);
                                                                setNewOrder({...newOrder, items: updatedItems});
                                                            }}
                                                            className="text-red-500 hover:bg-red-50 p-1 rounded-lg transition"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            )) : (
                                                <p className="text-center py-8 text-gray-400 text-sm italic">No items added yet</p>
                                            )}
                                        </div>
                                        
                                        <div className="pt-4 border-t border-gray-200 mt-4 flex justify-between items-center">
                                            <span className="text-sm font-bold text-gray-500 uppercase tracking-tight">Estimated Total</span>
                                            <span className="text-2xl font-black text-emerald-600">
                                                ₹{newOrder.items.reduce((acc, item) => acc + (item.product_price * item.quantity), 0).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex items-center justify-between">
                                        <div>
                                            <p className="text-xs text-gray-500 font-black uppercase">Payment Method</p>
                                            <select 
                                                value={newOrder.payment_method}
                                                onChange={e => setNewOrder({...newOrder, payment_method: e.target.value as any})}
                                                className="bg-transparent font-bold text-gray-900 outline-none mt-1"
                                            >
                                                <option value="cod">Cash on Delivery (COD)</option>
                                                <option value="online">Online Payment</option>
                                            </select>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-gray-500 font-black uppercase">Initial Status</p>
                                            <span className="inline-block mt-1 px-2 py-1 rounded bg-yellow-100 text-yellow-800 text-[10px] font-black uppercase">PENDING</span>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={handleCreateManualOrder}
                                        className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition transform hover:-translate-y-1 active:translate-y-0"
                                    >
                                        PLACE MANUAL ORDER
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
