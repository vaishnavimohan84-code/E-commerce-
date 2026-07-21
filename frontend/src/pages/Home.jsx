import { useEffect, useState } from "react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (keyword) params.keyword = keyword;
      if (category) params.category = category;
      const { data } = await api.get("/products", { params });
      setProducts(data.products);
    } catch (err) {
      setError("Could not load products. Is the backend server running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const categories = ["Electronics", "Fashion", "Home & Kitchen", "Sports"];

  return (
    <div className="container">
      <div className="hero">
        <h1>Discover Great Deals Every Day</h1>
        <p>Shop the latest electronics, fashion, home essentials and more.</p>
      </div>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search products..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <div className="category-filters">
        <button className={category === "" ? "active" : ""} onClick={() => setCategory("")}>
          All
        </button>
        {categories.map((c) => (
          <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading && <p>Loading products...</p>}
      {error && <p className="error">{error}</p>}

      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>

      {!loading && !error && products.length === 0 && <p>No products found.</p>}
    </div>
  );
};

export default Home;
