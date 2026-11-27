import { Link } from "react-router-dom";

const HeroSection = () => (
  <section className="ck-hero">
    <div className="ck-hero-copy">
      <p className="ck-eyebrow">DISCOVER SOMETHING GREAT</p>

      <h1>
        Good finds.
        <br />
        <span>Great feelings.</span>
      </h1>

      <p className="ck-hero-description">
        Explore products that fit your lifestyle, discover everyday essentials,
        and find your next favourite thing with clicKart.
      </p>

      <div className="ck-hero-actions">
        <Link to="/products" className="ck-primary-button">
          Explore products <span aria-hidden="true">↗</span>
        </Link>
        <a href="#categories" className="ck-secondary-link">
          Browse categories
        </a>
      </div>

      <div className="ck-hero-trust">
        <span>✓ Easy shopping</span>
        <span>✓ Secure checkout</span>
      </div>
    </div>

    <div className="ck-hero-visual" aria-label="clicKart shopping illustration">
      <div className="ck-hero-circle" />
      <div className="ck-hero-product-card ck-card-back">
        <span>YOUR DAILY EDIT</span>
        <div className="ck-art-circle" />
        <div className="ck-art-block" />
      </div>

      <div className="ck-hero-product-card ck-card-front">
        <span className="ck-art-star">✳</span>
        <div className="ck-art-bag">
          <span>ck.</span>
        </div>
        <p>A little something for you.</p>
      </div>

      <span className="ck-floating-label ck-label-top">MADE FOR YOUR DAY</span>
      <span className="ck-floating-label ck-label-bottom">
        FIND YOUR NEXT FAVOURITE ↗
      </span>
    </div>
  </section>
);

export default HeroSection;
