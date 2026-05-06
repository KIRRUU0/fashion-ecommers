import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductList from '../products/ProductList';

const WishlistPage = () => {
    const [wishlistItems, setWishlistItems] = useState(() => 
        JSON.parse(localStorage.getItem('wishlist') || '[]')
    );

    const loadWishlist = () => {
        const items = JSON.parse(localStorage.getItem('wishlist') || '[]');
        setWishlistItems(items);
    };

    useEffect(() => {
        window.addEventListener('wishlistUpdated', loadWishlist);
        return () => window.removeEventListener('wishlistUpdated', loadWishlist);
    }, []);

    return (
        <div className="container" style={{ padding: '4rem 0 8rem 0' }}>
            <div style={{ marginBottom: '4rem' }}>
                <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
                    <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link>
                    <span>/</span>
                    <span style={{ color: '#0f172a' }}>Wishlist</span>
                </div>
                <h1 style={{ fontSize: '3.5rem', fontWeight: 950, letterSpacing: '-0.04em', margin: 0, color: '#0f172a' }}>Daftar Keinginan</h1>
                <p style={{ color: '#64748b', fontSize: '1.1rem', marginTop: '0.5rem' }}>
                    Tersimpan <span style={{ color: '#ef4444', fontWeight: 800 }}>{wishlistItems.length}</span> produk favorit Anda.
                </p>
            </div>

            {wishlistItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '8rem 2rem', background: '#f8fafc', borderRadius: '3rem', border: '1px dashed #e2e8f0' }}>
                    <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>❤️</div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 850, marginBottom: '1rem', color: '#0f172a' }}>Wishlist Masih Kosong</h2>
                    <p style={{ color: '#64748b', marginBottom: '2.5rem', maxWidth: '400px', margin: '0 auto 2.5rem auto' }}>Simpan produk yang Anda sukai untuk memudahkannya ditemukan kembali nanti.</p>
                    <Link to="/products" style={{ display: 'inline-block', background: '#000', color: 'white', padding: '1rem 2.5rem', borderRadius: '1.5rem', textDecoration: 'none', fontWeight: 800 }}>Mulai Cari Produk</Link>
                </div>
            ) : (
                <ProductList products={wishlistItems} />
            )}
        </div>
    );
};

export default WishlistPage;
