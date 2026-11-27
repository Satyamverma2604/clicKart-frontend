import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";
import ProductGrid from "../components/product/ProductGrid";
import { getProducts } from "../api/productApi";

import "./Product.css";

const Product = () => {
  const [products, setProducts] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [sort, setSort] = useState("featured");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Read category and search from URL
  const selectedCategory = searchParams.get("category");
  const search = searchParams.get("search") || "";

  // Fetch products from backend
  useEffect(() => {
    let ignore = false;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

        if (!ignore) {
          const list = Array.isArray(data)
            ? data
            : Array.isArray(data?.content)
              ? data.content
              : [];

          setProducts(list);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load products. Please try again.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      ignore = true;
    };
  }, []);

  // Update search query in URL
  const handleSearchChange = (event) => {
    const value = event.target.value;
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set("search", value);
    } else {
      nextParams.delete("search");
    }

    setSearchParams(nextParams, { replace: true });
  };

  // Clear search
  const handleClearSearch = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("search");

    setSearchParams(nextParams, { replace: true });
  };

  // Clear selected category
  const handleClearCategory = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("category");

    setSearchParams(nextParams);
  };

  // Filter and sort products
  const visibleProducts = useMemo(() => {
    // Show only active products
    let result = products.filter((product) => product.active !== false);

    // Category filter
    if (selectedCategory) {
      result = result.filter(
        (product) =>
          product.categoryName?.toLowerCase() ===
          selectedCategory.toLowerCase(),
      );
    }

    // Search filter
    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((product) =>
        [product.name, product.brand, product.description].some((value) =>
          value?.toLowerCase().includes(query),
        ),
      );
    }

    // Sorting
    if (sort === "price-low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "price-high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "name") {
      result.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }

    return result;
  }, [products, selectedCategory, search, sort]);

  return (
    <div className="ck-products-page">
      <Header />

      <main className="ck-products-main">
        {/* Page Heading */}
        <section className="ck-products-heading">
          <p className="ck-products-eyebrow">THE clicKart COLLECTION</p>

          <h1>
            {selectedCategory
              ? `${selectedCategory} Collection`
              : "Find your next favourite."}
          </h1>

          <p>Explore everyday essentials and great finds, all in one place.</p>
        </section>

        {/* Search and Sorting */}
        <section className="ck-products-toolbar">
          <form
            className="ck-products-search"
            onSubmit={(event) => event.preventDefault()}
          >
            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search products or brands..."
              aria-label="Search products"
            />

            {search && (
              <button type="button" onClick={handleClearSearch}>
                Clear
              </button>
            )}
          </form>

          <label className="ck-products-sort">
            <span>Sort by</span>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </section>

        {/* Result Count and Category Filter */}
        <div className="ck-products-result-count">
          {loading
            ? "Loading products..."
            : `${visibleProducts.length} products`}
        </div>

        {selectedCategory && (
          <div className="ck-products-category-filter">
            <span>
              Showing category: <strong>{selectedCategory}</strong>
            </span>

            <button type="button" onClick={handleClearCategory}>
              Clear category
            </button>
          </div>
        )}

        {/* Product Results */}
        {loading ? (
          <div className="ck-products-message" role="status">
            Loading your products...
          </div>
        ) : error ? (
          <div className="ck-products-message ck-products-error" role="alert">
            <p>{error}</p>

            <button onClick={() => window.location.reload()}>Try again</button>
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="ck-products-message">
            <h3>No products found</h3>
            <p>Try another search or explore a different category.</p>

            {(selectedCategory || search) && (
              <button type="button" onClick={() => setSearchParams({})}>
                View all products
              </button>
            )}
          </div>
        ) : (
          <ProductGrid products={visibleProducts} />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Product;
