import { Link } from "react-router-dom";
import "./ProductCard.css";

const ProductCard = ({ product }) => {
  const {
    id,
    name,
    brand,
    description,
    price,
    stockQuantity,
    imageUrl,
    active,
  } = product;

  const unavailable = active === false || stockQuantity <= 0;

  return (
    <article className="ck-product-card">
      <Link
        to={`/products/${id}`}
        className="ck-product-image-link"
        aria-label={`View ${name}`}
      >
        <div className="ck-product-image">
          {imageUrl ? (
            <img src={imageUrl} alt={name} loading="lazy" />
          ) : (
            <div className="ck-product-image-placeholder">
              <span>{name?.charAt(0)?.toUpperCase() || "P"}</span>
            </div>
          )}

          {unavailable && <span className="ck-stock-badge">Unavailable</span>}
        </div>
      </Link>

      <div className="ck-product-info">
        <span className="ck-product-brand">{brand}</span>

        <Link to={`/products/${id}`} className="ck-product-name">
          {name}
        </Link>

        <p className="ck-product-description">
          {description || "Discover more about this product."}
        </p>

        <div className="ck-product-bottom">
          <span className="ck-product-price">
            ₹
            {Number(price).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>

          <span
            className={
              unavailable ? "ck-stock-status out-of-stock" : "ck-stock-status"
            }
          >
            {unavailable ? "Out of stock" : `${stockQuantity} available`}
          </span>
        </div>

        <Link to={`/products/${id}`} className="ck-view-product">
          View product <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
};

export default ProductCard;
