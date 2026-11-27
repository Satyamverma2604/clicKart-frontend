import { useEffect, useMemo, useState, useCallback } from "react";

import {
  getAdminProducts,
  getAdminCategories,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  updateAdminProductStatus,
} from "../../../api/adminProductApi";

import { useToast } from "../../../components/common/toast/useToast";

import "./Products.css";

const initialFormData = {
  name: "",
  description: "",
  price: "",
  stockQuantity: "",
  brand: "",
  imageUrl: "",
  categoryId: "",
  active: true,
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

const Products = () => {
  const { success, error } = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteProduct, setDeleteProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [updatingProductId, setUpdatingProductId] = useState(null);

  // Load all products
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const response = await getAdminProducts();

      setProducts(response.data || []);
    } catch (err) {
      console.error("Error fetching products:", err);

      const message = err.response?.data?.message || "Unable to load products.";

      setPageError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  }, [error]);

  // Load categories
  const fetchCategories = useCallback(async () => {
    try {
      const response = await getAdminCategories();

      setCategories(response.data || []);
    } catch (err) {
      console.error("Error fetching categories:", err);

      error(err.response?.data?.message || "Unable to load categories.");
    }
  }, [error]);

  // Initial data loading
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  // Search and filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        product.name?.toLowerCase().includes(search) ||
        product.brand?.toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === "ALL" ||
        String(product.categoryId) === categoryFilter;

      const stock = Number(product.stockQuantity);

      let matchesStatus = true;

      switch (statusFilter) {
        case "ACTIVE":
          matchesStatus = product.active === true;
          break;

        case "INACTIVE":
          matchesStatus = product.active === false;
          break;

        case "LOW_STOCK":
          matchesStatus = stock > 0 && stock <= 5;
          break;

        case "OUT_OF_STOCK":
          matchesStatus = stock === 0;
          break;

        case "ALL":
        default:
          matchesStatus = true;
          break;
      }

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, searchTerm, categoryFilter, statusFilter]);

  // Open add product modal
  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ ...initialFormData });
    setIsModalOpen(true);
  };

  // Open edit product modal
  const openEditModal = (product) => {
    setEditingProduct(product);

    setFormData({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      stockQuantity: product.stockQuantity ?? "",
      brand: product.brand || "",
      imageUrl: product.imageUrl || "",
      categoryId: product.categoryId?.toString() || "",
      active: product.active ?? true,
    });

    setIsModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    if (isSubmitting) return;

    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({ ...initialFormData });
  };

  // Handle form changes
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Submit product form
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.categoryId) {
      error("Please select a category.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      stockQuantity: Number(formData.stockQuantity),
      brand: formData.brand.trim(),
      imageUrl: formData.imageUrl.trim(),
      categoryId: Number(formData.categoryId),
      active: formData.active,
    };

    try {
      setIsSubmitting(true);

      if (editingProduct) {
        await updateAdminProduct(editingProduct.id, payload);

        success("Product updated successfully!");
      } else {
        await createAdminProduct(payload);

        success("Product created successfully!");
      }

      setIsModalOpen(false);
      setEditingProduct(null);
      setFormData({ ...initialFormData });

      await fetchProducts();
    } catch (err) {
      console.error("Error saving product:", err);

      error(
        err.response?.data?.message ||
          "Unable to save product. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Activate or deactivate product
  const handleStatusChange = async (product) => {
    const newStatus = !product.active;

    try {
      setUpdatingProductId(product.id);

      const response = await updateAdminProductStatus(product.id, newStatus);

      const updatedProduct = response.data;

      setProducts((previous) =>
        previous.map((item) =>
          item.id === product.id ? { ...item, ...updatedProduct } : item,
        ),
      );

      success(
        newStatus
          ? "Product activated successfully."
          : "Product deactivated successfully.",
      );
    } catch (err) {
      console.error("Error updating product status:", err);

      error(err.response?.data?.message || "Unable to update product status.");
    } finally {
      setUpdatingProductId(null);
    }
  };

  // Soft delete product (deactivate)
  const handleDelete = async () => {
    if (!deleteProduct) return;

    try {
      setIsDeleting(true);

      await deleteAdminProduct(deleteProduct.id);

      // Keep the product in the admin list as inactive
      setProducts((previous) =>
        previous.map((product) =>
          product.id === deleteProduct.id
            ? { ...product, active: false }
            : product,
        ),
      );

      success("Product deactivated successfully.");

      setDeleteProduct(null);
    } catch (err) {
      console.error("Error deleting product:", err);

      error(err.response?.data?.message || "Unable to deactivate product.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Product statistics
  const totalProducts = products.length;

  const activeProducts = products.filter(
    (product) => product.active === true,
  ).length;

  const inactiveProducts = products.filter(
    (product) => product.active === false,
  ).length;

  const lowStockProducts = products.filter(
    (product) =>
      Number(product.stockQuantity) > 0 && Number(product.stockQuantity) <= 5,
  ).length;

  const outOfStockProducts = products.filter(
    (product) => Number(product.stockQuantity) === 0,
  ).length;

  return (
    <div className="admin-products">
      {/* Page Header */}
      <div className="admin-products-header">
        <div>
          <h1>Product Management</h1>
          <p>Manage your store products, pricing and availability.</p>
        </div>

        <button className="admin-product-primary-btn" onClick={openAddModal}>
          <span>+</span>
          Add Product
        </button>
      </div>

      {/* Statistics */}
      <div className="admin-product-stats">
        <div className="admin-product-stat-card">
          <div className="admin-product-stat-icon blue">P</div>
          <div>
            <p>Total Products</p>
            <h3>{totalProducts}</h3>
          </div>
        </div>

        <div className="admin-product-stat-card">
          <div className="admin-product-stat-icon green">A</div>
          <div>
            <p>Active Products</p>
            <h3>{activeProducts}</h3>
          </div>
        </div>

        <div className="admin-product-stat-card">
          <div className="admin-product-stat-icon orange">L</div>
          <div>
            <p>Low Stock</p>
            <h3>{lowStockProducts}</h3>
          </div>
        </div>

        <div className="admin-product-stat-card">
          <div className="admin-product-stat-icon red">O</div>
          <div>
            <p>Out of Stock</p>
            <h3>{outOfStockProducts}</h3>
          </div>
        </div>
      </div>

      {/* Product Listing */}
      <div className="admin-products-container">
        <div className="admin-products-toolbar">
          <div className="admin-products-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search products by name or brand..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-products-filters">
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="ALL">All Categories</option>

              {categories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="LOW_STOCK">Low Stock </option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>
          </div>
        </div>

        <div className="admin-products-table-heading">
          <div>
            <h2>All Products</h2>
            <p>
              Showing {filteredProducts.length} of {totalProducts} products
            </p>
          </div>

          <button
            className="admin-product-refresh-btn"
            onClick={fetchProducts}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="admin-products-loading">
            <div className="admin-products-spinner"></div>
            <p>Loading products...</p>
          </div>
        ) : pageError ? (
          <div className="admin-products-empty">
            <h3>Unable to load products</h3>
            <p>{pageError}</p>

            <button
              className="admin-product-primary-btn"
              onClick={fetchProducts}
            >
              Try Again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="admin-products-empty">
            <div className="admin-products-empty-icon">P</div>

            <h3>No products found</h3>

            <p>
              {products.length === 0
                ? "Start by adding your first product."
                : "Try changing your search or filters."}
            </p>

            {products.length === 0 && (
              <button
                className="admin-product-primary-btn"
                onClick={openAddModal}
              >
                Add Your First Product
              </button>
            )}
          </div>
        ) : (
          <div className="admin-products-table-wrapper">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-info">
                        <div className="admin-product-image">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <span>
                              {product.name?.charAt(0)?.toUpperCase() || "P"}
                            </span>
                          )}
                        </div>

                        <div>
                          <strong>{product.name}</strong>
                          <small>{product.brand}</small>
                          <small className="admin-product-id">
                            ID: #{product.id}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="admin-product-category">
                        {product.categoryName || "Uncategorized"}
                      </span>
                    </td>

                    <td>
                      <strong className="admin-product-price">
                        {formatCurrency(product.price)}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`admin-product-stock ${
                          Number(product.stockQuantity) === 0
                            ? "out"
                            : Number(product.stockQuantity) <= 5
                              ? "low"
                              : "available"
                        }`}
                      >
                        {product.stockQuantity}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-product-status ${
                          product.active ? "active" : "inactive"
                        }`}
                      >
                        {product.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-product-actions">
                        <button
                          className="admin-product-action edit"
                          title="Edit product"
                          onClick={() => openEditModal(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="admin-product-action toggle"
                          title={
                            product.active
                              ? "Deactivate product"
                              : "Activate product"
                          }
                          disabled={updatingProductId === product.id}
                          onClick={() => handleStatusChange(product)}
                        >
                          {updatingProductId === product.id
                            ? "..."
                            : product.active
                              ? "Disable"
                              : "Enable"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div
          className="admin-product-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="admin-product-modal">
            <div className="admin-product-modal-header">
              <div>
                <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>

                <p>
                  {editingProduct
                    ? "Update your product information."
                    : "Enter the details of your new product."}
                </p>
              </div>

              <button
                type="button"
                className="admin-product-modal-close"
                onClick={closeModal}
                disabled={isSubmitting}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-product-form-grid">
                <div className="admin-product-form-group">
                  <label>Product Name *</label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="admin-product-form-group">
                  <label>Brand *</label>

                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Enter brand name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="admin-product-form-group">
                  <label>Price (₹) *</label>

                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </div>

                <div className="admin-product-form-group">
                  <label>Stock Quantity *</label>

                  <input
                    type="number"
                    name="stockQuantity"
                    value={formData.stockQuantity}
                    onChange={handleChange}
                    placeholder="Enter stock quantity"
                    min="0"
                    step="1"
                    required
                  />
                </div>

                <div className="admin-product-form-group full">
                  <label>Category *</label>

                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-product-form-group full">
                  <label>Image URL</label>

                  <input
                    type="url"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/product.jpg"
                    maxLength={500}
                  />
                </div>

                {formData.imageUrl && (
                  <div className="admin-product-image-preview full">
                    <label>Image Preview</label>

                    <img
                      src={formData.imageUrl}
                      alt="Product preview"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                      onLoad={(event) => {
                        event.currentTarget.style.display = "block";
                      }}
                    />
                  </div>
                )}

                <div className="admin-product-form-group full">
                  <label>Description</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter product description..."
                    rows={4}
                    maxLength={1000}
                  />
                </div>

                <div className="admin-product-form-checkbox full">
                  <label>
                    <input
                      type="checkbox"
                      name="active"
                      checked={formData.active}
                      onChange={handleChange}
                    />

                    <span>Make this product active</span>
                  </label>
                </div>
              </div>

              <div className="admin-product-modal-footer">
                <button
                  type="button"
                  className="admin-product-cancel-btn"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-product-primary-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingProduct
                      ? "Update Product"
                      : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deactivate Confirmation Modal */}
      {deleteProduct && (
        <div className="admin-product-modal-overlay">
          <div className="admin-product-delete-modal">
            <div className="admin-product-delete-icon">!</div>

            <h2>Deactivate Product?</h2>

            <p>
              Are you sure you want to deactivate
              <strong> {deleteProduct.name}</strong>? The product will no longer
              be available in your customer store.
            </p>

            <div className="admin-product-modal-footer">
              <button
                className="admin-product-cancel-btn"
                onClick={() => setDeleteProduct(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                className="admin-product-delete-confirm-btn"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deactivating..." : "Deactivate Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
