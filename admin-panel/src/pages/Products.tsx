import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X, Package, Tag, IndianRupee, Layers, Upload, Image as ImageIcon } from 'lucide-react';
import { endpoints } from '../lib/api';
import Swal from 'sweetalert2';

interface Variant {
  id?: string;
  name: string;
  price: number;
  stock_quantity: number;
  image_url?: string;
}

interface VariantField {
  name: string;
  price: number;
  stock_quantity: number;
  image: File | string | null;
  preview?: string;
  isExisting?: boolean; 
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  original_price: number | null;
  discount_percentage: number;
  stock_quantity: number;
  unit: string;
  brand: string;
  category_id: string;
  images: string[];
  variants?: Variant[];
  is_featured: boolean;
  is_new: boolean;
  is_trending: boolean;
}

interface Category {
  id: string;
  name: string;
}

interface ImageField {
  value: File | string; // File for new uploads, string for existing URLs
  preview?: string;
  isExisting?: boolean; // Flag to identify existing images
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    price: 0,
    original_price: 0,
    discount_percent: 0,
    stock_quantity: 0,
    unit: 'kg',
    brand: '',
    category_id: '',
    is_featured: false,
    is_new: false,
    is_trending: false,
  });
  const [imageFields, setImageFields] = useState<ImageField[]>([{ value: '' }]);
  const [variantFields, setVariantFields] = useState<VariantField[]>([]);
  const BASE_URL = "http://localhost:5000/uploads/";

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        endpoints.products.getAll(),
        endpoints.categories.getAll(),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        slug: product.slug,
        description: product.description || '',
        price: product.price,
        original_price: product.original_price || product.price,
        discount_percent: product.discount_percentage || 0,
        stock_quantity: product.stock_quantity,
        unit: product.unit,
        brand: product.brand || '',
        category_id: product.category_id || '',
        is_featured: !!product.is_featured,
        is_new: !!product.is_new,
        is_trending: !!product.is_trending,
      });
      // Initialize image fields with existing URLs
      if (product.images && product.images.length > 0) {
        setImageFields(product.images.map(url => ({
          value: url,
          preview: url,
          isExisting: true
        })));
      } else {
        setImageFields([{ value: '' }]);
      }
      
      // Initialize variants
      if (product.variants && product.variants.length > 0) {
        setVariantFields(product.variants.map(v => ({
            name: v.name,
            price: v.price,
            stock_quantity: v.stock_quantity,
            image: v.image_url || null,
            preview: v.image_url,
            isExisting: !!v.image_url
        })));
      } else {
        setVariantFields([]);
      }
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        slug: '',
        description: '',
        price: 0,
        original_price: 0,
        discount_percent: 0,
        stock_quantity: 0,
        unit: 'kg',
        brand: '',
        category_id: categories[0]?.id || '',
        is_featured: false,
        is_new: false,
        is_trending: false,
      });
      setImageFields([{ value: '' }]);
      setVariantFields([]);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    // Clean up object URLs
    imageFields.forEach(field => {
      if (field.preview && field.preview.startsWith('blob:')) {
        URL.revokeObjectURL(field.preview);
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Create FormData object
      const formDataToSend = new FormData();
      
      formDataToSend.append('name', formData.name);
      formDataToSend.append('slug', formData.slug);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price.toString());
      formDataToSend.append('original_price', formData.original_price.toString());
      formDataToSend.append('discount_percent', formData.discount_percent.toString());
      formDataToSend.append('stock_quantity', formData.stock_quantity.toString());
      formDataToSend.append('unit', formData.unit);
      formDataToSend.append('brand', formData.brand);
      formDataToSend.append('category_id', formData.category_id);
      formDataToSend.append('is_featured', formData.is_featured.toString());
      formDataToSend.append('is_new', formData.is_new.toString());
      formDataToSend.append('is_trending', formData.is_trending.toString());

      // Add images - handle both new files and existing URLs
      for (const field of imageFields) {
        if (field.value instanceof File) {
          // Append new file
          formDataToSend.append('images', field.value);
        } else if (field.isExisting && typeof field.value === 'string' && field.value.trim() !== '') {
          formDataToSend.append('existing_images', field.value);
        }
      }


      // Handle Variants
      const variantsData = variantFields.map((v) => ({
        name: v.name,
        price: v.price,
        stock_quantity: v.stock_quantity,
        image: v.isExisting && typeof v.image === 'string' ? v.image : null // Keep existing image URL if not changed
      }));
      
      formDataToSend.append('variants', JSON.stringify(variantsData));

      // Append variant images
      variantFields.forEach((v, index) => {
          if (v.image instanceof File) {
              formDataToSend.append(`variant_image_${index}`, v.image);
          }
      });

      if (editingProduct) {
        await endpoints.products.update(editingProduct.id, formDataToSend);
        Swal.fire({
          title: 'Success',
          text: 'Product updated successfully',
          icon: 'success',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000
        });
      } else {
        await endpoints.products.create(formDataToSend);
        Swal.fire({
          title: 'Success',
          text: 'Product created successfully',
          icon: 'success',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000
        });
      }
      handleCloseModal();
      fetchData();
    } catch (error: any) {
      Swal.fire({
        title: 'Error',
        text: error.response?.data?.message || 'Something went wrong',
        icon: 'error'
      });
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await endpoints.products.delete(id);
        Swal.fire('Deleted!', 'Product has been deleted.', 'success');
        fetchData();
      } catch (error: any) {
        Swal.fire('Error', error.response?.data?.message || 'Failed to delete product', 'error');
      }
    }
  };

  const handleImageFileChange = (index: number, file: File | null) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      Swal.fire({
        title: 'Invalid File',
        text: 'Please select an image file',
        icon: 'error'
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        title: 'File Too Large',
        text: 'Image must be smaller than 5MB',
        icon: 'error'
      });
      return;
    }

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    
    const newFields = [...imageFields];
    // Clean up old preview if it exists
    if (newFields[index].preview && newFields[index].preview?.startsWith('blob:')) {
      URL.revokeObjectURL(newFields[index].preview!);
    }
    
    newFields[index] = { value: file, preview: previewUrl, isExisting: false };
    setImageFields(newFields);
  };

  const addImageField = () => {
    setImageFields([...imageFields, { value: '' }]);
  };

  const removeImageField = (index: number) => {
    if (imageFields.length > 1) {
      const field = imageFields[index];
      // Clean up preview URL if it's a blob
      if (field.preview && field.preview.startsWith('blob:')) {
        URL.revokeObjectURL(field.preview);
      }
      const newFields = imageFields.filter((_, i) => i !== index);
      setImageFields(newFields);
    }
  };

  // Variant Handlers
  const addVariantField = () => {
    setVariantFields([...variantFields, { name: '', price: 0, stock_quantity: 0, image: null }]);
  };

  const removeVariantField = (index: number) => {
    const newFields = variantFields.filter((_, i) => i !== index);
    setVariantFields(newFields);
  };

  const handleVariantChange = (index: number, field: keyof VariantField, value: any) => {
    const newFields = [...variantFields];
    (newFields[index] as any)[field] = value;
    setVariantFields(newFields);
  };

  const handleVariantImageChange = (index: number, file: File | null) => {
      if (!file) return;
      const previewUrl = URL.createObjectURL(file);
      const newFields = [...variantFields];
      if (newFields[index].preview && newFields[index].preview?.startsWith('blob:')) {
         URL.revokeObjectURL(newFields[index].preview!);
      }
      newFields[index] = { ...newFields[index], image: file, preview: previewUrl, isExisting: false };
      setVariantFields(newFields);
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Products</h1>
          <p className="text-gray-600 mt-1">Total {products.length} products found</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Product
        </button>
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Brand
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tags
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                    </div>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          {product.images && product.images.length > 0 ? (
                            <img className="h-10 w-10 rounded object-cover" 
                            src={`${BASE_URL}${product.images[0]}`} alt={product.name} />
                          ) : (
                            <div className="h-10 w-10 rounded bg-gray-200 flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                          <div className="text-sm text-gray-500">/{product.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{product.brand || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {categories.find(c => c.id === product.category_id)?.name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">₹{product.price}</div>
                      {product.original_price && product.original_price > product.price && (
                        <div className="text-xs text-gray-500 line-through">₹{product.original_price}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.stock_quantity} {product.unit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-1">
                        {product.is_featured && (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                            Featured
                          </span>
                        )}
                        {product.is_new && (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            New
                          </span>
                        )}
                        {product.is_trending && (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                            Trending
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleOpenModal(product)}
                        className="text-emerald-600 hover:text-emerald-900 mr-4"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile/Tablet Card View */}
      <div className="lg:hidden space-y-4">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
            No products found.
          </div>
        ) : (
          products.map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-4">
                {/* Product Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex-shrink-0">
                    {product.images && product.images.length > 0 ? (
                      <img 
                        className="h-16 w-16 sm:h-20 sm:w-20 rounded object-cover" 
                        src={`${BASE_URL}${product.images[0]}`} 
                        alt={product.name} 
                      />
                    ) : (
                      <div className="h-16 w-16 sm:h-20 sm:w-20 rounded bg-gray-200 flex items-center justify-center">
                        <Package className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">/{product.slug}</p>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {product.is_featured && (
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Featured
                        </span>
                      )}
                      {product.is_new && (
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          New
                        </span>
                      )}
                      {product.is_trending && (
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                          Trending
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Product Details Grid */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Brand</p>
                    <p className="text-sm font-medium text-gray-900">{product.brand || '-'}</p>
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Category</p>
                    <p className="text-sm font-medium text-gray-900">
                      {categories.find(c => c.id === product.category_id)?.name || 'Unknown'}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Price</p>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">₹{product.price}</p>
                      {product.original_price && product.original_price > product.price && (
                        <p className="text-xs text-gray-500 line-through">₹{product.original_price}</p>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Stock</p>
                    <p className="text-sm font-medium text-gray-900">
                      {product.stock_quantity} {product.unit}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => handleOpenModal(product)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span className="text-sm font-medium">Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="text-sm font-medium">Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-4 sm:px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Product Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setFormData({
                        ...formData,
                        name,
                        slug: name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')
                      });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Brand */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    required
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Select Category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => {
                      const price = Number(e.target.value);
                      let discount_percent = 0;
                      if (formData.original_price > 0) {
                        if (formData.original_price > price) {
                           discount_percent = Math.round(((formData.original_price - price) / formData.original_price) * 100);
                        } else {
                           discount_percent = 0;
                        }
                      }
                      setFormData({ ...formData, price, discount_percent });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Original Price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.original_price}
                    onChange={(e) => {
                      const original_price = Number(e.target.value);
                      let discount_percent = 0;
                      if (original_price > 0) {
                        if (original_price > formData.price) {
                           discount_percent = Math.round(((original_price - formData.price) / original_price) * 100);
                        } else {
                           discount_percent = 0;
                        }
                      }
                      setFormData({ ...formData, original_price, discount_percent });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Discount Percentage */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.discount_percent}
                    onChange={(e) => setFormData({ ...formData, discount_percent: Number(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Stock Quantity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: Number(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Unit */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Unit *
                  </label>
                  <select
                    required
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="kg">Kilogram (kg)</option>
                    <option value="g">Gram (g)</option>
                    <option value="l">Liter (l)</option>
                    <option value="ml">Milliliter (ml)</option>
                    <option value="pcs">Pieces (pcs)</option>
                    <option value="pack">Pack</option>
                    <option value="box">Box</option>
                  </select>
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Images */}
                <div className="md:col-span-2">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Product Images
                    </label>
                    <button
                      type="button"
                      onClick={addImageField}
                      className="text-emerald-600 hover:text-emerald-700 text-sm flex items-center"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Image
                    </button>
                  </div>
                  <div className="space-y-4">
                    {imageFields.map((field, idx) => (
                      <div key={idx} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <label className="flex items-center justify-center px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-emerald-500 transition">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageFileChange(idx, e.target.files?.[0] || null)}
                                className="hidden"
                              />
                              <Upload className="w-5 h-5 mr-2 text-gray-400" />
                              <span className="text-sm text-gray-600">
                                {field.value instanceof File 
                                  ? field.value.name 
                                  : field.isExisting 
                                    ? 'Change image' 
                                    : 'Choose image file'}
                              </span>
                            </label>
                          </div>
                          
                          {imageFields.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeImageField(idx)}
                              className="text-red-500 p-2 hover:bg-red-50 rounded"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          )}
                        </div>

                        {/* Image Preview */}
                        {field.preview && (
                          <div className="mt-3">
                            <img
                              src={field.isExisting ? `${BASE_URL}${field.preview}` : field.preview}
                              alt={`Preview ${idx + 1}`}
                              className="h-24 w-24 object-cover rounded border border-gray-200"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Upload image files. Max file size: 5MB
                  </p>
                </div>

                {/* Product Variants */}
                <div className="md:col-span-2">
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Product Variants
                        </label>
                        <button
                            type="button"
                            onClick={addVariantField}
                            className="text-emerald-600 hover:text-emerald-700 text-sm flex items-center"
                        >
                            <Plus className="w-4 h-4 mr-1" />
                            Add Variant
                        </button>
                    </div>
                    <div className="space-y-4">
                        {variantFields.map((variant, idx) => (
                            <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Size/Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. 100ml"
                                            value={variant.name}
                                            onChange={(e) => handleVariantChange(idx, 'name', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Price (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={variant.price}
                                            onChange={(e) => handleVariantChange(idx, 'price', Number(e.target.value))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Stock</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={variant.stock_quantity}
                                            onChange={(e) => handleVariantChange(idx, 'stock_quantity', Number(e.target.value))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Image</label>
                                        <div className="flex items-center gap-2">
                                            <label className="flex-1 cursor-pointer">
                                                <div className="px-3 py-2 border border-gray-300 rounded bg-white text-sm text-center hover:bg-gray-100 truncate">
                                                    {variant.image instanceof File 
                                                        ? variant.image.name 
                                                        : variant.isExisting 
                                                            ? 'Change Image' 
                                                            : 'Select'}
                                                </div>
                                                <input 
                                                    type="file" 
                                                    accept="image/*"
                                                    className="hidden" 
                                                    onChange={(e) => handleVariantImageChange(idx, e.target.files?.[0] || null)}
                                                />
                                            </label>
                                            <button 
                                                type="button" 
                                                onClick={() => removeVariantField(idx)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                {variant.preview && (
                                    <div className="mt-2">
                                        <img 
                                            src={variant.isExisting ? `${BASE_URL}${variant.preview}` : variant.preview} 
                                            alt="Variant Preview" 
                                            className="h-16 w-16 object-cover rounded border"
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Checkboxes */}
                <div className="md:col-span-2 space-y-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="is_featured"
                      checked={formData.is_featured}
                      onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                      className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                    />
                    <label htmlFor="is_featured" className="ml-2 block text-sm text-gray-900">
                      Featured Product
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="is_new"
                      checked={formData.is_new}
                      onChange={(e) => setFormData({ ...formData, is_new: e.target.checked })}
                      className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                    />
                    <label htmlFor="is_new" className="ml-2 block text-sm text-gray-900">
                      New Product
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="is_trending"
                      checked={formData.is_trending}
                      onChange={(e) => setFormData({ ...formData, is_trending: e.target.checked })}
                      className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                    />
                    <label htmlFor="is_trending" className="ml-2 block text-sm text-gray-900">
                      Trending Product
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="w-full sm:w-auto px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}