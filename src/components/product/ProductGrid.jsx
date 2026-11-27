import ProductCard from "./ProductCard";

const ProductGrid = ({ products }) => {
  if (products.length === 0) {
    return (
      <div className="ck-products-empty">
        <h3>No products found</h3>
        <p>Try another search or clear your filters.</p>
      </div>
    );
  }

  return (
    <div className="ck-products-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
