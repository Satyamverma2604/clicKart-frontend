import { useEffect } from "react";
import AppRoutes from "./routes/AppRoutes";
import { getProducts } from "./api/productApi";

function App() {
  useEffect(() => {
    getProducts()
      .then((response) => {
        console.log("Products:", response.data);
      })
      .catch((error) => {
        console.error("API Error:", error);
      });
  }, []);

  return <AppRoutes />;
}

export default App;
