import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../../services/api';
import ProductList from './ProductList';

const ProductsPage = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const initialCategory = queryParams.get('category') || '';
    
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState(initialCategory);
    const [search, setSearch] = useState(queryParams.get('search') || '');
    const [sortBy, setSortBy] = useState('latest');

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const urlCategory = queryParams.get('category') || '';
        const urlSort = queryParams.get('sort') || 'latest';
        const urlSearch = queryParams.get('search') || '';
        setCategory(urlCategory);
        setSortBy(urlSort);
        setSearch(urlSearch);
    }, [location.search]);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = {};
                if (category) params.category = category;
                if (sortBy) params.sort = sortBy;
                if (search) params.search = search;

                const response = await api.get('/products', { params });
                setProducts(response.data.products || []);
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [category, sortBy]);

    return (
        <div className="container" style={{ padding: '1.5rem 0 6rem 0' }}>
            {/* Breadcrumbs Compact */}
            <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>
                <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link>
                <span>/</span>
                <span style={{ color: '#0f172a' }}>Semua Produk</span>
            </div>

            {/* Header Section Compact */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.75rem', fontWeight: 950, letterSpacing: '-0.04em', margin: '0 0 0.5rem 0', color: '#0f172a' }}>
                        Jelajahi Koleksi
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1rem', margin: 0 }}>
                        Menampilkan <span style={{ color: '#2563eb', fontWeight: 800 }}>{products.length}</span> item gaya terbaikmu.
                    </p>
                </div>

                {/* Filters */}
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <select 
                        value={category} 
                        onChange={(e) => setCategory(e.target.value)}
                        style={{ padding: '0.75rem 1.25rem', borderRadius: '0.85rem', border: '1px solid #e2e8f0', background: '#fff', fontWeight: 750, fontSize: '0.85rem', outline: 'none', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
                    >
                        <option value="">Semua Kategori</option>
                        <option value="baju">Baju</option>
                        <option value="celana">Celana</option>
                    </select>

                    <select 
                        value={sortBy} 
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{ padding: '0.75rem 1.25rem', borderRadius: '0.85rem', border: '1px solid #e2e8f0', background: '#fff', fontWeight: 750, fontSize: '0.85rem', outline: 'none', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
                    >
                        <option value="latest">Terbaru</option>
                        <option value="popular">Terpopuler</option>
                        <option value="price_low">Harga Terendah</option>
                        <option value="price_high">Harga Tertinggi</option>
                    </select>
                </div>
            </div>

            <div style={{ height: '1px', background: '#f1f5f9', width: '100%', marginBottom: '2.5rem' }}></div>

            {/* Product Grid Layout Optimized */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '6rem', fontSize: '1.1rem', fontWeight: 700, color: '#94a3b8' }}>
                    Menyiapkan koleksi...
                </div>
            ) : (
                <ProductList products={products} sortBy={sortBy} />
            )}
        </div>
    );
};

export default ProductsPage;
