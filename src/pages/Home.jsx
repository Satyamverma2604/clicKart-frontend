import Header from "../components/common/Header/Header";
import Footer from "../components/common/Footer/Footer";
import HeroSection from "../components/common/Home/HeroSection";
import CategoriesSection from "../components/common/Home/CategoriesSection";
import FeaturedSection from "../components/common/Home/FeaturedSection";
import "./Home.css";

const Home = () => {
  return (
    <div className="ck-home">
      <Header />

      <main>
        <HeroSection />

        <section className="ck-benefits">
          <div>
            <span>01</span> Curated finds
          </div>
          <div>
            <span>02</span> Simple shopping
          </div>
          <div>
            <span>03</span> Secure payments
          </div>
          <div>
            <span>04</span> Made for you
          </div>
        </section>

        <CategoriesSection />
        <FeaturedSection />
      </main>

      <Footer />
    </div>
  );
};

export default Home;
