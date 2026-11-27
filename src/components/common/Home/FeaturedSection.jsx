import { Link } from "react-router-dom";

const FeaturedSection = () => (
  <>
    <section className="ck-featured" id="featured">
      <div className="ck-featured-copy">
        <p className="ck-eyebrow">A GOOD PLACE TO START</p>
        <h2>
          Your next favourite is <span>out there.</span>
        </h2>
        <p>
          Browse our collection and discover products that suit your everyday
          life. Your next great find starts here.
        </p>
        <Link to="/products" className="ck-primary-button">
          Shop all products <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <div className="ck-featured-art" aria-hidden="true">
        <span>✳</span>
        <strong>
          FIND
          <br />
          YOUR
          <br />
          THING.
        </strong>
      </div>
    </section>

    <section className="ck-discover">
      <div>
        <p className="ck-eyebrow">STAY CURIOUS</p>
        <h2>
          Good things are <span>waiting.</span>
        </h2>
        <p>Explore clicKart and find something you'll love.</p>
      </div>
      <Link to="/products" className="ck-text-link">
        Start exploring ↗
      </Link>
    </section>
  </>
);

export default FeaturedSection;
