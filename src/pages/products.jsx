import React, { useState, useEffect } from 'react';
import { Plus, Package, X, ChevronDown, ChevronRight, Edit, Trash2 } from 'lucide-react';
import api, { API_BASE_URL } from '../apiConfig/api';

const ProductsPage = () => {
  const [categories, setCategories] = useState([]);
  const [productsByCategory, setProductsByCategory] = useState({});
  const [expandedCategories, setExpandedCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [operationLoading, setOperationLoading] = useState(false);
  const [imageUpdateKey, setImageUpdateKey] = useState(Date.now());
  const [error, setError] = useState(null);

  const fetchCategories = async () => {
    try {
      const response = await api.get('listProduct?categoryList=yes');
      if (response.data && response.data.results) {
        const categoryList = response.data.results.map(item => item.category);
        const uniqueCategories = [...new Set(categoryList)];
        setCategories(uniqueCategories);
        const expandedState = {};
        uniqueCategories.forEach(cat => {
          expandedState[cat] = true;
        });
        setExpandedCategories(expandedState);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to fetch categories');
      setCategories([]);
    }
  };

  const fetchProductsByCategory = async (category) => {
    try {
      console.log(`Fetching products for category: ${category}`);
      const response = await api.get(`listProduct?category=${encodeURIComponent(category)}`);
  
      if (response.data && response.data.results) {
        // Log the first few products to inspect their structure
        console.log('API Response Data Structure:', {
          totalProducts: response.data.results.length,
          sampleProduct: response.data.results[0] ? {
            id: response.data.results[0].id,
            name: response.data.results[0].name,
            filepath: response.data.results[0].filepath
          } : 'No products'
        });
  
        // Process the products to ensure consistent filepath handling
        const processedProducts = response.data.results.map(product => ({
          ...product,
          filepath: product.filepath ? product.filepath.replace(/\\/g, '/').split('/').pop() : ''
        }));
  
        // Log a sample processed product
        if (processedProducts.length > 0) {
          console.log('Processed Product Example:', {
            original: response.data.results[0]?.filepath,
            processed: processedProducts[0]?.filepath
          });
        }
  
        setProductsByCategory(prev => ({
          ...prev,
          [category]: processedProducts
        }));
  
      } else {
        console.warn(`No results found for category: ${category}`);
        setProductsByCategory(prev => ({
          ...prev,
          [category]: []
        }));
      }
    } catch (error) {
      console.error('Error details:', {
        category,
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
  
      setProductsByCategory(prev => ({
        ...prev,
        [category]: []
      }));
    }
  };
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      setError(null);
      try {
        await fetchCategories();
      } finally {
        setLoading(false);
      }
    };
    initializeData();
  }, []);

  useEffect(() => {
    categories.forEach(category => {
      fetchProductsByCategory(category);
    });
  }, [categories]);

  const handleAddProduct = async (formData) => {
    setOperationLoading(true);
    setError(null);
    
    try {
      const formDataToSend = new FormData();
      
      // Append all text fields
      formDataToSend.append('name', formData.name);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('quantity', formData.quantity);
      
      // Handle file
      if (formData.filepath instanceof File) {
        formDataToSend.append('filepath', formData.filepath, formData.filepath.name);
      }
  
      // Make the API call
      const response = await api.post('addProduct', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
  
      if (response.status === 200) {
        setIsAddModalOpen(false);
        await fetchProductsByCategory(formData.category);
        await fetchCategories();
        setImageUpdateKey(Date.now());
      }
    } catch (error) {
      console.error('Error adding product:', error);
      const errorMessage = error.response?.data?.message || 'Failed to add product';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setOperationLoading(false);
    }
  };
  
  const handleEditProduct = async (formData) => {
    setOperationLoading(true);
    setError(null);
    const formDataToSend = new FormData();

    try {
      formDataToSend.append('name', formData.name);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('quantity', formData.quantity);

      if (formData.filepath instanceof File) {
        formDataToSend.append('filepath', formData.filepath);
      } else if (typeof formData.filepath === 'string') {
        formDataToSend.append('filepath', formData.filepath);
      }

      console.log('FormData contents:');
      for (let pair of formDataToSend.entries()) {
        console.log(pair[0] + ': ' + pair[1]);
      }

      const response = await api.put(
        `editProduct?id=${selectedProduct.id}`, 
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.status === 200) {
        setIsEditModalOpen(false);
        await fetchProductsByCategory(formData.category);
        if (formData.category !== selectedProduct.category) {
          await fetchProductsByCategory(selectedProduct.category);
          await fetchCategories();
        }
        setSelectedProduct(null);
        setImageUpdateKey(Date.now());
      }
    } catch (error) {
      console.error('Error editing product:', error);
      setError(error.response?.data?.message || 'Failed to update product');
    } finally {
      setOperationLoading(false);
    }
  };

  const handleDeleteProduct = async (productId, category) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setOperationLoading(true);
      setError(null);
      try {
        const response = await api.put(`deleteProduct?id=${productId}`);
        if (response.status === 200) {
          await fetchProductsByCategory(category);
          await fetchCategories();
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        setError(error.response?.data?.message || 'Failed to delete product');
      } finally {
        setOperationLoading(false);
      }
    }
  };

  const ProductCard = ({ product, onEdit, onDelete }) => (
    <div className="bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="w-full h-48 md:h-56 relative">
        {product.filepath ? (
          <div className="w-full h-full">
            <img
              src={`https://tnbsg.klabsindia.com/v1/uploads/${product.filepath.split('\\').pop()}`}
              alt={product.name}
              className="w-full h-full object-cover rounded-t-lg"
              onError={(e) => {
                if (e.target) {
                  const container = e.target.parentElement;
                  if (container) {
                    container.innerHTML = `
                      <div class="w-full h-full bg-gray-100 flex items-center justify-center rounded-t-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400">
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                        </svg>
                      </div>
                    `;
                  }
                }
              }}
            />
          </div>
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center rounded-t-lg">
            <Package size={48} className="text-gray-400" />
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-2 bg-blue-50 rounded-full shadow-sm hover:bg-blue-100 transition-colors"
            title="Edit product"
          >
            <Edit size={16} className="text-blue-600" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-2 bg-red-50 rounded-full shadow-sm hover:bg-red-100 transition-colors"
            title="Delete product"
          >
            <Trash2 size={16} className="text-red-600" />
          </button>
        </div>
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold line-clamp-1">{product.name}</h3>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            parseInt(product.quantity) > 0
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}>
            {product.quantity} in stock
          </span>
        </div>
        <p className="text-gray-600 text-sm line-clamp-2 mb-2">{product.description}</p>
        <p className="text-lg font-semibold text-blue-600">₹{Number(product.price).toLocaleString('en-IN')}</p>
      </div>
    </div>
  );
  const CategorySection = ({ category }) => (
    <div className="mb-8 bg-white rounded-lg shadow-sm">
      <div 
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
        onClick={() => setExpandedCategories(prev => ({
          ...prev,
          [category]: !prev[category]
        }))}
      >
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          {expandedCategories[category] ? 
            <ChevronDown className="w-5 h-5 mr-2" /> : 
            <ChevronRight className="w-5 h-5 mr-2" />
          }
          {category}
        </h2>
        <span className="text-sm text-gray-500">
          {productsByCategory[category]?.length || 0} products
        </span>
      </div>
      {expandedCategories[category] && (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
          {productsByCategory[category]?.map(product => (
            <ProductCard 
              key={`${product.id}-${imageUpdateKey}`}
              product={product} 
              onEdit={() => {
                setSelectedProduct(product);
                setIsEditModalOpen(true);
              }}
              onDelete={() => handleDeleteProduct(product.id, category)}
            />
          ))}
        </div>
      )}
    </div>
  );

  const ProductModal = ({ isOpen, onClose, mode = 'add', onSubmit }) => {
    const [localFormData, setLocalFormData] = useState({
      name: '',
      price: '',
      category: '',
      description: '',
      quantity: '',
      filepath: ''
    });

    useEffect(() => {
      if (isOpen && mode === 'edit' && selectedProduct) {
        setLocalFormData({
          name: selectedProduct.name,
          price: selectedProduct.price,
          category: selectedProduct.category,
          description: selectedProduct.description,
          quantity: selectedProduct.quantity,
          filepath: selectedProduct.filepath
        });
      } else if (isOpen && mode === 'add') {
        setLocalFormData({
          name: '',
          price: '',
          category: '',
          description: '',
          quantity: '',
          filepath: ''
        });
      }
    }, [isOpen, mode, selectedProduct]);

    const handleFileChange = (e) => {
      const file = e.target.files?.[0];
      if (file) {
        console.log('File selected:', file.name);
        setLocalFormData(prev => ({
          ...prev,
          filepath: file
        }));
      }
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      if (operationLoading) return;
      onSubmit(localFormData);
    };

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-md my-8">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {mode === 'add' ? 'Add New Product' : 'Edit Product'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
              disabled={operationLoading}
            >
              <X size={20} />
            </button>
          </div>
          {error && (
            <div className="mx-6 mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  value={localFormData.name}
                  onChange={(e) => setLocalFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter product name"
                  required
                  disabled={operationLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={localFormData.category}
                  onChange={(e) => setLocalFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter product category"
                  required
                  disabled={operationLoading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={localFormData.description}
                  onChange={(e) => setLocalFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter product description"
                  rows="3"
                  required
                  disabled={operationLoading}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (₹)
                  </label>
                  <input
                 type="number"
                 value={localFormData.price}
                 onChange={(e) => setLocalFormData(prev => ({ ...prev, price: e.target.value }))}
                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                 placeholder="Enter price"
                 min="0"
                 required
                 disabled={operationLoading}
               />
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">
                 Quantity
               </label>
               <input
                 type="number"
                 value={localFormData.quantity}
                 onChange={(e) => setLocalFormData(prev => ({ ...prev, quantity: e.target.value }))}
                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                 placeholder="Enter quantity"
                 min="0"
                 required
                 disabled={operationLoading}
               />
             </div>
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">
               Product Image
             </label>
             <input
               type="file"
               onChange={handleFileChange}
               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
               accept="image/*"
               disabled={operationLoading}
               {...(mode === 'add' ? { required: true } : {})}
             />
             {mode === 'edit' && localFormData.filepath && (
               <p className="mt-1 text-sm text-gray-500">
                 {typeof localFormData.filepath === 'string' 
                   ? `Current image: ${localFormData.filepath.split('\\').pop()}`
                   : `Selected new image: ${localFormData.filepath.name}`
                 }
               </p>
             )}
           </div>
         </div>
         <div className="flex justify-end gap-3 mt-6">
           <button
             type="button"
             onClick={onClose}
             className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
             disabled={operationLoading}
           >
             Cancel
           </button>
           <button
             type="submit"
             className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors flex items-center"
             disabled={operationLoading}
           >
             {operationLoading ? (
               <>
                 <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                 Processing...
               </>
             ) : mode === 'add' ? 'Add Product' : 'Save Changes'}
           </button>
         </div>
       </form>
     </div>
   </div>
 );
};

return (
 <div className="min-h-screen bg-gray-100 p-4 sm:p-6">
   <div className="max-w-7xl mx-auto">
     <div className="flex flex-col sm:flex-row justify-between items-center mb-8">
       <div>
         <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Product Catalog</h1>
         <p className="text-gray-600 mt-1">Manage products by category</p>
       </div>
       <button
         onClick={() => setIsAddModalOpen(true)}
         className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
         disabled={operationLoading}
       >
         <Plus className="w-5 h-5 mr-2" />
         Add Product
       </button>
     </div>
     
     {error && (
       <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
         {error}
       </div>
     )}

     {loading ? (
       <div className="flex justify-center items-center h-64">
         <div className="animate-spin rounded-full h-12 w-12 border-2 border-blue-600 border-t-transparent"></div>
       </div>
     ) : categories.length === 0 ? (
       <div className="text-center py-12 bg-white rounded-lg shadow">
         <Package className="mx-auto h-12 w-12 text-gray-400" />
         <h3 className="mt-2 text-lg font-medium text-gray-900">No Categories Found</h3>
         <p className="mt-1 text-gray-500">Get started by adding your first product.</p>
       </div>
     ) : (
       <div className="space-y-6">
         {categories.map((category) => (
           <CategorySection 
             key={category} 
             category={category}
           />
         ))}
       </div>
     )}

     <ProductModal
       isOpen={isAddModalOpen}
       onClose={() => {
         setIsAddModalOpen(false);
         setError(null);
       }}
       mode="add"
       onSubmit={handleAddProduct}
     />

     <ProductModal
       isOpen={isEditModalOpen}
       onClose={() => {
         setIsEditModalOpen(false);
         setSelectedProduct(null);
         setError(null);
       }}
       mode="edit"
       onSubmit={handleEditProduct}
     />
   </div>
 </div>
);
};

export default ProductsPage;