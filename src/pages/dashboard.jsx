import React, { useState, useEffect } from 'react';
import api from '../apiConfig/api';
import { ShoppingBag, Package, TrendingUp, Clock, ShoppingCart, Users, Boxes } from 'lucide-react';

// Custom INR Icon component
const InrIcon = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M6 3h12M6 8h12M6 13l8.5 8M15 13H6" />
  </svg>
);

const DashboardPage = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    orderStats: {
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0
    },
    recentTransactions: []
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [ordersResponse, productsResponse] = await Promise.all([
        api.get('/listOrder'),
        api.get('/listProduct')
      ]);

      const ordersData = ordersResponse.data.results || [];
      const productsData = productsResponse.data.results || [];

      setOrders(ordersData);
      setProducts(productsData);

      const totalRevenue = ordersData.reduce((sum, order) => sum + parseFloat(order.totalPrice), 0);

      const orderStats = ordersData.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      }, {
        pending: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0
      });

      const recentTransactions = ordersData
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setStats({
        totalOrders: ordersData.length,
        totalRevenue,
        totalProducts: productsData.length,
        orderStats,
        recentTransactions
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
    setLoading(false);
  };

  const StatCard = ({ title, value, icon: Icon, description, color = 'blue' }) => (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center">
        <div className={`rounded-full bg-${color}-100 p-3 mr-4`}>
          <Icon className={`h-8 w-8 text-${color}-600`} />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <div className="flex items-baseline">
            <p className="text-2xl font-semibold text-gray-900">
              {typeof value === 'number' && title.toLowerCase().includes('revenue') 
                ? `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}` 
                : value}
            </p>
            {description && (
              <p className="ml-2 text-sm text-gray-500">{description}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const StatusBadge = ({ status }) => {
    const getStatusColor = (status) => {
      const colors = {
        pending: 'bg-yellow-100 text-yellow-800',
        processing: 'bg-blue-100 text-blue-800',
        shipped: 'bg-indigo-100 text-indigo-800',
        delivered: 'bg-green-100 text-green-800',
        cancelled: 'bg-red-100 text-red-800'
      };
      return colors[status] || 'bg-gray-100 text-gray-800';
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">Overview of your store's performance</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <StatCard
                title="Total Revenue"
                value={stats.totalRevenue}
                icon={InrIcon}
                color="green"
              />
              <StatCard
                title="Total Orders"
                value={stats.totalOrders}
                icon={ShoppingBag}
                color="blue"
              />
              <StatCard
                title="Available Products"
                value={stats.totalProducts}
                icon={Boxes}
                color="purple"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
              {Object.entries(stats.orderStats).map(([status, count]) => (
                <div key={status} className="bg-white rounded-lg shadow-md p-4">
                  <div className="flex justify-between items-center">
                    <StatusBadge status={status} />
                    <span className="text-xl font-semibold">{count}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Orders {status}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-lg shadow-md">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
                <Clock className="h-5 w-5 text-gray-400" />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full table-auto">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 uppercase text-xs">
                      <th className="py-3 px-6 text-left">Order ID</th>
                      <th className="py-3 px-6 text-left">Date</th>
                      <th className="py-3 px-6 text-left">Products</th>
                      <th className="py-3 px-6 text-left">Total Amount</th>
                      <th className="py-3 px-6 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-600 text-sm">
                    {stats.recentTransactions.map((order) => (
                      <tr key={order.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-3 px-6">#{order.id}</td>
                        <td className="py-3 px-6">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td className="py-3 px-6">
                          {order.products.length} {order.products.length === 1 ? 'item' : 'items'}
                        </td>
                        <td className="py-3 px-6 font-medium">
                          ₹{parseFloat(order.totalPrice).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-6">
                          <StatusBadge status={order.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;