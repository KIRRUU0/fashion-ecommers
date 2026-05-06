import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { getOptimizedImage } from '../../services/imageHelper';

const ProductCard = ({ product }) => {
    const navigate = useNavigate();
    const [isWishlisted, setIsWishlisted] = useState(() => {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        return wishlist.some(item => item.id === product.id);
    });

    useEffect(() => {
        const handleWishlistUpdate = () => {
            const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
            setIsWishlisted(wishlist.some(item => item.id === product.id));
        };
        window.addEventListener('wishlistUpdated', handleWishlistUpdate);
        return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
    }, [product.id]);

    const toggleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();

        const savedUser = localStorage.getItem('user');
        if (!savedUser) {
            alert('Silakan login terlebih dahulu untuk menggunakan fitur wishlist!');
            navigate('/login');
            return;
        }
        
        let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        if (isWishlisted) {
            wishlist = wishlist.filter(item => item.id !== product.id);
        } else {
            wishlist.push(product);
        }
        
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        setIsWishlisted(!isWishlisted);
        window.dispatchEvent(new Event('wishlistUpdated'));
    };

    const formattedPrice = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(product.variants?.[0]?.price || 0);

    return (
        <Link to={`/products/${product.slug}`} className="product-card" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <div style={{ position: 'relative', aspectRatio: '3/4', borderRadius: '1.5rem', overflow: 'hidden', marginBottom: '1.25rem', background: '#f8fafc' }}>
                <img 
                    src={getOptimizedImage(product.image_url, { width: 400 })} 
                    alt={product.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                    onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
                    onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                />
                
                {/* Wishlist Button */}
                <button 
                    onClick={toggleWishlist}
                    style={{ 
                        position: 'absolute', 
                        top: '1rem', 
                        right: '1rem', 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '50%', 
                        border: 'none', 
                        background: 'white', 
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        zIndex: 10,
                        transition: 'all 0.3s'
                    }}
                >
                    <i className={`bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'}`} style={{ color: isWishlisted ? '#ef4444' : '#0f172a', fontSize: '1.2rem' }}></i>
                </button>

                {/* Category Badge */}
                <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(5px)', padding: '0.4rem 0.8rem', borderRadius: '0.75rem', fontSize: '0.65rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {product.category?.name || 'Koleksi'}
                </div>
            </div>

            <div style={{ padding: '0 0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                    <i className="bi bi-star-fill" style={{ color: '#fbbf24', fontSize: '0.75rem' }}></i>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800 }}>{product.rating || '4.8'}</span>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>| Terjual {product.sales_count || '100'}+</span>
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</h3>
                <p style={{ fontSize: '1.1rem', fontWeight: 900, color: '#2563eb', margin: 0 }}>{formattedPrice}</p>
            </div>
        </Link>
    );
};

export default ProductCard;
