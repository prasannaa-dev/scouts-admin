import React, { useState, useEffect } from 'react';
import { Package, RefreshCcw, MapPin, Calendar, ShoppingBag, IndianRupee } from 'lucide-react';
import api from '../apiConfig/api';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('listOrder');
      if (response.data?.results) {
        setOrders(response.data.results);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to load orders. Please try again.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAddress = (addressIdRef) => {
    if (!addressIdRef) return 'No address provided';
    
    const {
      fullName,
      phoneNumber,
      doorNo,
      street,
      address,
      city,
      state,
      pincode,
      primaryOrSecondary
    } = addressIdRef;

    const parts = [
      fullName && `${fullName}`,
      doorNo && `Door No: ${doorNo}`,
      street && street,
      address && address,
      city && city,
      state && state,
      pincode && `PIN: ${pincode}`,
      phoneNumber && `Phone: ${phoneNumber}`,
      primaryOrSecondary && `(${primaryOrSecondary})`
    ].filter(Boolean);
    
    return parts.join(', ');
  };

  const OrderCard = ({ order }) => {
    // Parse the products string into an array of objects
    const parseProducts = (productsString) => {
      try {
        if (!productsString) return [];
        
        // If it's already an array, return it
        if (Array.isArray(productsString)) return productsString;
        
        // Remove unnecessary escape characters and parse
        const cleanString = productsString.replace(/\\/g, '');
        // Parse the string format "[{\"productId\":8,\"quantity\":1}]"
        const parsed = JSON.parse(cleanString);
        console.log('Parsed products:', parsed);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.error('Error parsing products:', error, productsString);
        return [];
      }
    };
  
    // Get products array
    const products = parseProducts(order?.products);
    
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 mb-4 border border-gray-200">
        <div className="flex flex-col md:flex-row justify-between">
          <div className="flex-1">
            {/* Header */}
            <div className="flex items-center space-x-3 mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Order #{order?.id || 'N/A'}</h3>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                order?.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                order?.status === 'completed' ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {(order?.status?.charAt(0).toUpperCase() + order?.status?.slice(1)) || 'Unknown'}
              </span>
            </div>
  
            {/* Order Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Calendar size={16} />
                <span>Ordered on {order?.createdAt ? formatDate(order.createdAt) : 'N/A'}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <IndianRupee size={16} />
                <span className="font-semibold text-gray-900">
                  ₹{order?.totalPrice?.toLocaleString('en-IN') || '0'}
                </span>
              </div>
            </div>
  
            {/* Products List */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center space-x-2 mb-2">
                <ShoppingBag size={16} className="text-gray-500" />
                <h4 className="font-medium text-gray-700">Products</h4>
              </div>
              <div className="ml-6 space-y-2">
                {products && products.length > 0 ? (
                  products.map((product, index) => (
                    <div 
                      key={`${product.productId}-${index}`}
                      className="flex items-center space-x-2 text-sm text-gray-600"
                    >
                      <span className="w-6 text-center font-medium">×{product.quantity || 0}</span>
                      <span>Product ID: {product.productId || 'N/A'}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-500">No products found</div>
                )}
              </div>
            </div>
  
            {/* Rest of your existing OrderCard code */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <MapPin size={16} className="text-gray-500" />
                <h4 className="font-medium text-gray-700">Delivery Address</h4>
              </div>
              <div className="ml-6 p-3 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-600">
                  {formatAddress(order?.addressIdRef)}
                </p>
              </div>
            </div>
            
            {/* Payment Info */}
            {order?.paymentMethod && (
              <div className="mt-4 text-sm text-gray-600">
                <span className="font-medium">Payment Method:</span> {order.paymentMethod}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-lg shadow-md">
          <h3 className="text-xl font-medium text-gray-900 mb-2">{error}</h3>
          <button
            onClick={fetchOrders}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
            <p className="text-sm text-gray-500 mt-1">
              Total Orders: {orders.length}
            </p>
          </div>
          <button
            onClick={fetchOrders}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <RefreshCcw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">No orders found</h3>
              <p className="mt-1 text-sm text-gray-500">New orders will appear here.</p>
            </div>
          ) : (
            orders.map((order) => (
              <OrderCard key={order?.id || Math.random()} order={order} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default OrdersPage;