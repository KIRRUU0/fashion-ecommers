import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import api from './services/api';
import ProductList from './features/products/ProductList';
import ProductDetail from './features/products/ProductDetail';
import ProductsPage from './features/products/ProductsPage';
import CartPage from './features/checkout/CartPage';
import CheckoutPage from './features/checkout/CheckoutPage';
import AuthPage from './features/auth/AuthPage';
import ProfilePage from './features/auth/ProfilePage';
import OrdersPage from './features/orders/OrdersPage';
import PaymentSimulation from './features/checkout/PaymentSimulation';
import WishlistPage from './features/wishlist/WishlistPage';

const SearchBar = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleSearch = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      setShowDropdown(false);
      navigate(`/products?search=${encodeURIComponent(query.trim())}`);
    }
  };

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.trim().length > 1) {
        try {
          const response = await api.get('/products', {
            params: { search: query }
          });
          const results = response.data.products || [];
          setSuggestions(results.slice(0, 5));
          setShowDropdown(true);
        } catch (error) { console.error("Search error:", error); }
      } else {
        setSuggestions([]);
        setShowDropdown(false);
      }
    };
    const timer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="search-container" style={{ position: 'relative', width: '350px' }}>
      <div style={{ position: 'relative' }}>
        <i className="bi bi-search" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '0.9rem' }}></i>
        <input 
          type="text" 
          placeholder="Cari gaya terbaikmu..." 
          value={query} 
          onChange={(e) => setQuery(e.target.value)} 
          onKeyDown={handleSearch}
          className="search-input" 
          style={{ width: '100%', padding: '0.85rem 1.5rem 0.85rem 3rem', borderRadius: '2rem', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '0.9rem', outline: 'none', transition: 'all 0.3s' }} 
        />
      </div>
      {showDropdown && suggestions.length > 0 && (
        <div style={{ position: 'absolute', top: '110%', left: 0, right: 0, background: 'white', borderRadius: '1.5rem', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', zIndex: 1000, overflow: 'hidden', border: '1px solid #f1f5f9' }}>
          {suggestions.map((item) => (
            <Link key={item.id} to={`/products/${item.slug}`} onClick={() => setShowDropdown(false)} style={{ display: 'flex', gap: '1rem', padding: '1rem', textDecoration: 'none', color: 'inherit', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ width: '45px', height: '45px', borderRadius: '0.75rem', overflow: 'hidden', flexShrink: 0, background: '#f8fafc' }}>
                <img src={`https://placehold.co/100x100/f1f5f9/64748b?text=${encodeURIComponent(item.name)}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 750, lineHeight: 1.2 }}>{item.name}</p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(item.variants?.[0]?.price || 0)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

const SectionHeader = ({ subtitle, title, link = "/products" }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
    <div>
      <p style={{ color: '#2563eb', fontWeight: 850, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.2em', marginBottom: '0.5rem' }}>{subtitle}</p>
      <h2 style={{ fontSize: '2.75rem', fontWeight: 950, letterSpacing: '-0.03em', margin: 0, color: '#0f172a' }}>{title}</h2>
    </div>
    <Link to={link} style={{ color: '#2563eb', fontWeight: 800, textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.85rem 1.75rem', borderRadius: '1.25rem', background: 'rgba(37, 99, 235, 0.05)', transition: 'all 0.3s' }}>
      Lihat Semua <i className="bi bi-arrow-right"></i>
    </Link>
  </div>
);

const AppContent = () => {
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [shippingCount, setShippingCount] = useState(0);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const location = useLocation();
  const isPaymentSimulation = location.pathname.includes('/payment-simulation');
  const isAuthPage = location.pathname === '/login';

  const updateOrderCounts = () => {
    const orders = JSON.parse(localStorage.getItem('user_orders') || '[]');
    const shipping = orders.filter(o => o.status === 'Dikirim').length;
    setShippingCount(shipping);
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartCount(cart.reduce((acc, item) => acc + item.quantity, 0));
    };

    updateCartCount();
    updateOrderCounts();

    window.addEventListener('cartUpdated', updateCartCount);
    window.addEventListener('ordersUpdated', updateOrderCounts);
    window.addEventListener('authChanged', () => {
      const u = localStorage.getItem('user');
      setUser(u ? JSON.parse(u) : null);
    });

    return () => {
      window.removeEventListener('cartUpdated', updateCartCount);
      window.removeEventListener('ordersUpdated', updateOrderCounts);
    };
  }, []);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setUser(null);
    setShowLogoutModal(false);
    window.location.href = '/';
  };

  return (
    <div className="app">
      {!isPaymentSimulation && !isAuthPage && (
        <nav className="navbar" style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '90px', background: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(15px)', borderBottom: '1px solid rgba(241, 245, 249, 0.5)', zIndex: 1000, display: 'flex', alignItems: 'center' }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <Link to="/" style={{ textDecoration: 'none', color: '#000', fontSize: '1.75rem', fontWeight: 950, letterSpacing: '-0.05em' }}>
              Fashion<span style={{ color: '#2563eb' }}>Lab</span>
            </Link>
            
            <SearchBar />

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <Link to="/wishlist" style={{ color: '#0f172a', fontSize: '1.35rem', position: 'relative' }}><i className="bi bi-heart"></i></Link>
              <Link to="/cart" style={{ color: '#0f172a', fontSize: '1.35rem', position: 'relative' }}>
                <i className="bi bi-bag"></i>
                {cartCount > 0 && (
                  <span style={{ position: 'absolute', top: '-5px', right: '-8px', background: '#2563eb', color: 'white', fontSize: '0.65rem', fontWeight: 900, width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white' }}>
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link to="/orders" style={{ color: '#0f172a', fontSize: '1.35rem', position: 'relative' }}>
                <i className="bi bi-truck"></i>
                {shippingCount > 0 && (
                  <span style={{ position: 'absolute', top: '-5px', right: '-8px', background: '#ea580c', color: 'white', fontSize: '0.65rem', fontWeight: 900, width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white' }}>
                    {shippingCount}
                  </span>
                )}
              </Link>
              
              <div style={{ width: '1px', height: '25px', background: '#e2e8f0', margin: '0 0.5rem' }}></div>

              {user ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <Link to="/profile" style={{ textDecoration: 'none', color: '#0f172a', fontWeight: 850, display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.95rem' }}>
                    <i className="bi bi-person-circle" style={{ fontSize: '1.5rem' }}></i>
                    {user.name}
                  </Link>
                  <button onClick={handleLogout} style={{ padding: '0.6rem 1.5rem', borderRadius: '1rem', border: 'none', background: '#fee2e2', color: '#ef4444', fontWeight: 850, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.3s' }}>Logout</button>
                </div>
              ) : (
                <Link to="/login" style={{ textDecoration: 'none', background: '#000', color: 'white', padding: '0.75rem 1.75rem', borderRadius: '1.25rem', fontWeight: 850, fontSize: '0.9rem' }}>Login</Link>
              )}
            </div>
          </div>
        </nav>
      )}

      <div style={{ paddingTop: (isPaymentSimulation || isAuthPage) ? '0' : '90px' }}>
        <Routes>
          <Route path="/" element={
            <main className="container" style={{ padding: '4rem 0' }}>
              <div className="hero-banner" style={{ marginBottom: '8rem', height: '500px', borderRadius: '3rem', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', display: 'flex', alignItems: 'center', padding: '0 5rem', position: 'relative', overflow: 'hidden' }}>
                <div style={{ maxWidth: '600px', position: 'relative', zIndex: 2 }}>
                  <span style={{ display: 'inline-block', padding: '0.6rem 1.25rem', background: '#2563eb', color: 'white', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '2rem' }}>Koleksi Terbatas 2024</span>
                  <h1 style={{ fontSize: '4.5rem', fontWeight: 950, letterSpacing: '-0.04em', lineHeight: 1.1, marginBottom: '1.5rem', color: '#0f172a' }}>Temukan Gaya <br/>Terbaikmu Sekarang</h1>
                  <p style={{ fontSize: '1.15rem', color: '#64748b', lineHeight: 1.6, marginBottom: '3rem', maxWidth: '500px' }}>Koleksi eksklusif dengan kualitas premium untuk menunjang penampilan sehari-harimu lebih berkelas.</p>
                  <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '1rem', background: '#000', color: 'white', padding: '1.25rem 2.5rem', borderRadius: '1.5rem', textDecoration: 'none', fontWeight: 850, transition: 'all 0.3s' }}>
                    Jelajahi Koleksi <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
                {/* Decorative elements to replace missing image */}
                <div style={{ position: 'absolute', right: '-10%', top: '10%', width: '600px', height: '600px', background: 'rgba(37, 99, 235, 0.03)', borderRadius: '50%' }}></div>
              </div>

              <section style={{ marginBottom: '8rem' }}>
                <SectionHeader subtitle="Pilihan Terbaik" title="Produk Terlaris" link="/products?sort=popular" />
                <ProductList limit={8} horizontal isTerlaris={true} />
              </section>

              <section style={{ marginBottom: '8rem' }}>
                <SectionHeader subtitle="Trend Terbaru" title="Koleksi Terbaru" link="/products?sort=latest" />
                <ProductList limit={8} horizontal />
              </section>

              <section style={{ marginBottom: '8rem' }}>
                <SectionHeader subtitle="Atasan" title="Katalog Baju" link="/products?category=baju" />
                <ProductList limit={8} horizontal categoryId={1} />
              </section>

              <section>
                <SectionHeader subtitle="Bawahan" title="Katalog Celana" link="/products?category=celana" />
                <ProductList limit={8} horizontal categoryId={2} />
              </section>
            </main>
          } />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/payment-simulation/:orderId" element={<PaymentSimulation />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Routes>

        {showLogoutModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '2rem' }}>
            <div style={{ background: 'white', width: '100%', maxWidth: '450px', borderRadius: '3rem', padding: '3.5rem', textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', animation: 'modalPop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}>
              <div style={{ width: '90px', height: '90px', background: '#fee2e2', borderRadius: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2.5rem auto' }}>
                <i className="bi bi-box-arrow-right" style={{ fontSize: '2.5rem', color: '#ef4444' }}></i>
              </div>
              <h3 style={{ fontSize: '2rem', fontWeight: 950, marginBottom: '1rem', color: '#0f172a', letterSpacing: '-0.02em' }}>Mau Keluar?</h3>
              <p style={{ color: '#64748b', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: '3rem', fontWeight: 500 }}>Apakah Anda yakin ingin keluar dari akun FashionLab?</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <button 
                  onClick={confirmLogout}
                  style={{ width: '100%', height: '65px', borderRadius: '1.5rem', background: '#ef4444', color: 'white', border: 'none', fontWeight: 800, fontSize: '1.05rem', cursor: 'pointer', transition: 'all 0.3s' }}
                >
                  Ya, Keluar Sekarang
                </button>
                <button 
                  onClick={() => setShowLogoutModal(false)}
                  style={{ width: '100%', height: '65px', borderRadius: '1.5rem', background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', fontWeight: 800, fontSize: '1.05rem', cursor: 'pointer', transition: 'all 0.3s' }}
                >
                  Batalkan
                </button>
              </div>
            </div>
          </div>
        )}

        <style>{`
          @keyframes modalPop {
            from { opacity: 0; transform: scale(0.9) translateY(20px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
        `}</style>
      </div>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
