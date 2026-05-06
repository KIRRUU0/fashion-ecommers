import { useState, useEffect } from 'react';
import api from '../../services/api';
import ProductCard from './ProductCard';

const ProductList = ({ categoryId, limit, horizontal, isTerlaris, sortBy, products: propProducts }) => {
    const [products, setProducts] = useState(propProducts || []);
    const [loading, setLoading] = useState(!propProducts);

    useEffect(() => {
        const processProducts = (data) => {
            // Enrich with fake sales and rating data for simulation
            let enriched = data.map(p => ({
                ...p,
                sales_count: (p.id * 73) % 100 + 50, // Deterministic fake sales (50-150)
                rating: (4.5 + (p.id % 6) * 0.1).toFixed(1) // Deterministic fake rating (4.5-5.0)
            }));

            // Sort based on isTerlaris or sortBy prop
            if (isTerlaris || sortBy === 'popular') {
                enriched.sort((a, b) => b.sales_count - a.sales_count);
            } else if (sortBy === 'price_low') {
                enriched.sort((a, b) => (a.variants?.[0]?.price || 0) - (b.variants?.[0]?.price || 0));
            } else if (sortBy === 'price_high') {
                enriched.sort((a, b) => (b.variants?.[0]?.price || 0) - (a.variants?.[0]?.price || 0));
            }

            if (limit) {
                enriched = enriched.slice(0, limit);
            }
            return enriched;
        };

        if (propProducts) {
            setProducts(processProducts(propProducts));
            setLoading(false);
            return;
        }

        const fetchProducts = async () => {
            try {
                const response = await api.get('/products', {
                    params: { category_id: categoryId }
                });
                let data = response.data.products || [];
                setProducts(processProducts(data));
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [categoryId, limit, isTerlaris, sortBy, propProducts]);

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>Memuat koleksi...</div>;

    if (products.length === 0) {
        return (
            <div style={{ width: '100%', padding: '4rem', textAlign: 'center', background: '#f8fafc', borderRadius: '2rem', border: '1px dashed #e2e8f0', color: '#64748b' }}>
                Belum ada produk untuk kategori ini.
            </div>
        );
    }

    // Grid Container Style
    const gridStyle = horizontal ? {
        display: 'flex',
        overflowX: 'auto',
        gap: '2.5rem',
        paddingBottom: '1rem',
        justifyContent: products.length < 4 ? 'center' : 'flex-start',
        scrollSnapType: 'x mandatory',
        WebkitOverflowScrolling: 'touch',
        width: '100%'
    } : {
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '3rem 2rem',
        width: '100%'
    };

    return (
        <div style={gridStyle}>
            {products.map(product => (
                <div key={product.id} style={{ scrollSnapAlign: 'start', flexShrink: 0, width: horizontal ? '300px' : 'auto' }}>
                    <ProductCard product={product} />
                </div>
            ))}
        </div>
    );
};

export default ProductList;
