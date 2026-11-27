import { useEffect, useMemo, useState } from "react";

import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
} from "../../../api/adminCategoryApi";

import { useToast } from "../../../components/common/toast/useToast";

import "./Categories.css";

const initialFormData = {
  name: "",
  description: "",
};

const Categories = () => {
  const { success, error } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteCategory, setDeleteCategory] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setPageError("");

      const response = await getAdminCategories();

      setCategories(response.data || []);
    } catch (err) {
      console.error("Error fetching categories:", err);

      const message =
        err.response?.data?.message || "Unable to load categories.";

      setPageError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Search categories
  const filteredCategories = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return categories.filter((category) => {
      return (
        category.name?.toLowerCase().includes(search) ||
        category.description?.toLowerCase().includes(search)
      );
    });
  }, [categories, searchTerm]);

  // Open add modal
  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({ ...initialFormData });
    setIsModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name || "",
      description: category.description || "",
    });

    setIsModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    if (isSubmitting) return;

    setIsModalOpen(false);
    setEditingCategory(null);
    setFormData({ ...initialFormData });
  };

  // Handle input
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update category
  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
    };

    try {
      setIsSubmitting(true);

      if (editingCategory) {
        await updateAdminCategory(editingCategory.id, payload);

        success("Category updated successfully!");
      } else {
        await createAdminCategory(payload);

        success("Category created successfully!");
      }

      setIsModalOpen(false);
      setEditingCategory(null);
      setFormData({ ...initialFormData });

      await fetchCategories();
    } catch (err) {
      console.error("Error saving category:", err);

      error(err.response?.data?.message || "Unable to save category.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete category
  const handleDelete = async () => {
    if (!deleteCategory) return;

    try {
      setIsDeleting(true);

      await deleteAdminCategory(deleteCategory.id);

      success("Category deleted successfully!");

      // Refresh categories after successful deletion
      await fetchCategories();
    } catch (err) {
      console.error("Error deleting category:", err);

      error(err.response?.data?.message || "Unable to delete category.");
    } finally {
      setIsDeleting(false);
      setDeleteCategory(null);
    }
  };
  const totalCategories = categories.length;

  const totalProducts = categories.reduce(
    (total, category) => total + Number(category.productCount || 0),
    0,
  );

  return (
    <div className="admin-categories">
      {/* Header */}
      <div className="admin-categories-header">
        <div>
          <h1>Category Management</h1>

          <p>Organize and manage your store product categories.</p>
        </div>

        <button className="admin-category-primary-btn" onClick={openAddModal}>
          <span>+</span>
          Add Category
        </button>
      </div>

      {/* Statistics */}
      <div className="admin-category-stats">
        <div className="admin-category-stat-card">
          <div className="admin-category-stat-icon blue">C</div>

          <div>
            <p>Total Categories</p>
            <h3>{totalCategories}</h3>
          </div>
        </div>

        <div className="admin-category-stat-card">
          <div className="admin-category-stat-icon green">P</div>

          <div>
            <p>Products Across Categories</p>
            <h3>{totalProducts}</h3>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="admin-categories-container">
        {/* Search */}
        <div className="admin-categories-toolbar">
          <div className="admin-categories-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <button
            className="admin-category-refresh-btn"
            onClick={fetchCategories}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {/* Table heading */}
        <div className="admin-categories-table-heading">
          <div>
            <h2>All Categories</h2>

            <p>
              Showing {filteredCategories.length} of {totalCategories}{" "}
              categories
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="admin-categories-loading">
            <div className="admin-categories-spinner"></div>
            <p>Loading categories...</p>
          </div>
        ) : pageError ? (
          <div className="admin-categories-empty">
            <h3>Unable to load categories</h3>
            <p>{pageError}</p>

            <button
              className="admin-category-primary-btn"
              onClick={fetchCategories}
            >
              Try Again
            </button>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="admin-categories-empty">
            <div className="admin-category-empty-icon">C</div>

            <h3>No categories found</h3>

            <p>
              {categories.length === 0
                ? "Start by creating your first category."
                : "Try changing your search term."}
            </p>

            {categories.length === 0 && (
              <button
                className="admin-category-primary-btn"
                onClick={openAddModal}
              >
                Add Your First Category
              </button>
            )}
          </div>
        ) : (
          <div className="admin-categories-table-wrapper">
            <table className="admin-categories-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Products</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <div className="admin-category-info">
                        <div className="admin-category-avatar">
                          {category.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div>
                          <strong>{category.name}</strong>

                          <small>ID: #{category.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="admin-category-description">
                        {category.description || "No description"}
                      </span>
                    </td>

                    <td>
                      <span className="admin-category-product-count">
                        {category.productCount ?? 0}
                      </span>
                    </td>

                    <td>
                      <div className="admin-category-actions">
                        <button
                          className="admin-category-action edit"
                          onClick={() => openEditModal(category)}
                        >
                          Edit
                        </button>

                        <button
                          className="admin-category-action delete"
                          onClick={() => setDeleteCategory(category)}
                        >
                          Delete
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

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="admin-category-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="admin-category-modal">
            <div className="admin-category-modal-header">
              <div>
                <h2>
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>

                <p>
                  {editingCategory
                    ? "Update category information."
                    : "Enter the details of your new category."}
                </p>
              </div>

              <button
                type="button"
                className="admin-category-modal-close"
                onClick={closeModal}
                disabled={isSubmitting}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-category-form-group">
                <label>Category Name *</label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter category name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              <div className="admin-category-form-group">
                <label>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter category description..."
                  rows={4}
                  maxLength={500}
                />
              </div>

              <div className="admin-category-modal-footer">
                <button
                  type="button"
                  className="admin-category-cancel-btn"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-category-primary-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteCategory && (
        <div className="admin-category-modal-overlay">
          <div className="admin-category-delete-modal">
            <div className="admin-category-delete-icon">!</div>

            <h2>Delete Category?</h2>

            <p>
              Are you sure you want to delete
              <strong> {deleteCategory.name}</strong>? This action cannot be
              undone.
            </p>

            <div className="admin-category-modal-footer">
              <button
                className="admin-category-cancel-btn"
                onClick={() => setDeleteCategory(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                className="admin-category-delete-confirm-btn"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
