import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import ProductList from './ProductList';
import { getOptimizedImage } from '../../services/imageHelper';

const ProductDetail = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [reviews, setReviews] = useState([]);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await api.get(`/products/${slug}`);
                const data = response.data;
                if (data && data.id) {
                    // Enrich with fake stats for consistent demo experience
                    const enrichedProduct = {
                        ...data,
                        sales_count: (data.id * 73) % 100 + 50,
                        rating: (4.5 + (data.id % 6) * 0.1).toFixed(1)
                    };
                    
                    setProduct(enrichedProduct);
                    setSelectedVariant(enrichedProduct.variants?.[0]);
                    
                    // Wishlist check
                    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
                    setIsWishlisted(wishlist.some(item => item.id === data.id));

                    const allReviews = JSON.parse(localStorage.getItem('product_reviews') || '{}');
                    const productReviews = allReviews[data.id] || [
                        { id: 1, user: 'Budi Santoso', rating: 5, comment: 'Kualitas kainnya juara, adem banget pas dipakai siang hari!' },
                        { id: 2, user: 'Dewi Lestari', rating: 5, comment: 'Cuttingannya pas banget di badan. Worth it dengan harganya.' },
                        { id: 3, user: 'Rian Hidayat', rating: 4, comment: 'Pengiriman sangat cepat, barang sampai dengan selamat tanpa cacat.' }
                    ];
                    setReviews(productReviews);
                }
            } catch (error) {
                console.error("Error fetching product:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
        window.scrollTo(0, 0);
    }, [slug]);

    const toggleWishlist = () => {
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

    const handleAddToCart = () => {
        const savedUser = localStorage.getItem('user');
        if (!savedUser) {
            alert('Silakan login terlebih dahulu untuk menambahkan produk ke keranjang!');
            navigate('/login');
            return;
        }

        if (!selectedVariant) return;
        const cartItem = {
            id: product.id,
            name: product.name,
            price: selectedVariant.price,
            quantity: quantity,
            image_url: product.image_url,
            variant_id: selectedVariant.id,
            color: selectedVariant.color,
            size: selectedVariant.size || 'M'
        };
        const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingIndex = existingCart.findIndex(item => item.variant_id === selectedVariant.id);
        if (existingIndex > -1) {
            existingCart[existingIndex].quantity += quantity;
        } else {
            existingCart.push(cartItem);
        }
        localStorage.setItem('cart', JSON.stringify(existingCart));
        window.dispatchEvent(new Event('cartUpdated'));
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    if (loading) return <div style={{ padding: '10rem', textAlign: 'center', fontSize: '1.2rem', fontWeight: 700 }}>Memuat detail produk...</div>;
    if (!product) return <div style={{ padding: '10rem', textAlign: 'center' }}>Produk tidak ditemukan.</div>;

    const formattedPrice = new Intl.NumberFormat('id-ID', {
        style: 'currency', currency: 'IDR', minimumFractionDigits: 0,
    }).format(selectedVariant?.price || 0);

    return (
        <div className="container" style={{ padding: '4rem 0 8rem 0' }}>
            {showSuccess && (
                <div style={{ position: 'fixed', top: '110px', right: '2rem', background: '#10b981', color: 'white', padding: '1rem 2rem', borderRadius: '1rem', boxShadow: '0 10px 30px rgba(16, 185, 129, 0.2)', zIndex: 2000, display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <i className="bi bi-check-circle-fill"></i>
                    <span style={{ fontWeight: 700 }}>Berhasil ditambahkan ke keranjang!</span>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5rem', alignItems: 'start', marginBottom: '8rem' }}>
                <div style={{ position: 'sticky', top: '120px' }}>
                    <div style={{ aspectRatio: '3/4', borderRadius: '2.5rem', overflow: 'hidden', background: '#f8fafc', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.08)' }}>
                        <img src={getOptimizedImage(product.image_url, { width: 800 })} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                </div>

                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <i className="bi bi-star-fill" style={{ color: '#fbbf24' }}></i>
                            <span style={{ fontWeight: 800 }}>{product.rating || '4.8'}</span>
                            <span style={{ color: '#64748b', fontSize: '0.9rem' }}>({reviews.length} Ulasan)</span>
                        </div>
                        <div style={{ width: '1px', height: '15px', background: '#e2e8f0' }}></div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                            <span style={{ color: '#2563eb', fontWeight: 800 }}>{product.sales_count || '100'}+</span>
                            <span style={{ color: '#64748b', marginLeft: '0.4rem' }}>Terjual</span>
                        </div>
                    </div>

                    <h1 style={{ fontSize: '3.5rem', fontWeight: 950, letterSpacing: '-0.05em', lineHeight: 1.1, marginBottom: '1rem' }}>{product.name}</h1>
                    <p style={{ fontSize: '2.25rem', fontWeight: 900, color: '#2563eb', marginBottom: '3rem' }}>{formattedPrice}</p>

                    <div style={{ marginBottom: '3rem' }}>
                        <h4 style={{ textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.2em', color: '#64748b', marginBottom: '1.25rem', fontWeight: 800 }}>Deskripsi Produk</h4>
                        <p style={{ lineHeight: 1.8, color: '#475569', fontSize: '1.05rem' }}>{product.description}</p>
                    </div>

                    <div style={{ marginBottom: '3.5rem' }}>
                        <h4 style={{ textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.2em', color: '#64748b', marginBottom: '1.5rem', fontWeight: 800 }}>Pilih Warna</h4>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            {product.variants?.map(variant => (
                                <button 
                                    key={variant.id}
                                    onClick={() => setSelectedVariant(variant)}
                                    style={{ 
                                        width: '45px', height: '45px', borderRadius: '50%', 
                                        border: selectedVariant?.id === variant.id ? '3px solid #000' : '1px solid #e2e8f0',
                                        background: variant.color_hex || '#f1f5f9', cursor: 'pointer', padding: '3px'
                                    }}
                                >
                                    <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: variant.color_hex }}></div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '1.25rem', height: '65px', padding: '0.4rem', minWidth: '140px', justifyContent: 'space-between' }}>
                            <button onClick={() => setQuantity(Math.max(1, quantity - 1))} style={{ width: '45px', height: '45px', borderRadius: '1rem', border: 'none', background: 'white', fontWeight: 800, cursor: 'pointer' }}>-</button>
                            <span style={{ fontSize: '1.1rem', fontWeight: 900 }}>{quantity}</span>
                            <button onClick={() => setQuantity(quantity + 1)} style={{ width: '45px', height: '45px', borderRadius: '1rem', border: 'none', background: 'white', fontWeight: 800, cursor: 'pointer' }}>+</button>
                        </div>
                        
                        <button onClick={handleAddToCart} style={{ flex: 1, height: '65px', borderRadius: '1.25rem', background: '#000', color: 'white', border: 'none', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                            <i className="bi bi-bag-plus"></i> Tambahkan ke Keranjang
                        </button>

                        {/* Wishlist Button in Detail */}
                        <button 
                            onClick={toggleWishlist}
                            style={{ 
                                width: '65px', 
                                height: '65px', 
                                borderRadius: '1.25rem', 
                                border: '1px solid #e2e8f0', 
                                background: isWishlisted ? 'rgba(239, 68, 68, 0.05)' : 'white', 
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.3s'
                            }}
                        >
                            <i className={`bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'}`} style={{ color: isWishlisted ? '#ef4444' : '#0f172a', fontSize: '1.5rem' }}></i>
                        </button>
                    </div>
                </div>
            </div>

            {/* REVIEWS & RECOMMENDATIONS (KEEPING ORIGINAL) */}
            <div style={{ marginBottom: '8rem', borderTop: '1px solid #f1f5f9', paddingTop: '5rem' }}>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '3rem' }}>Ulasan Pelanggan</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                    {reviews.map(review => (
                        <div key={review.id} style={{ padding: '2.5rem', background: '#f8fafc', borderRadius: '2rem', border: '1px solid #f1f5f9' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>{review.user}</span>
                                <div style={{ display: 'flex', gap: '2px', color: '#fbbf24' }}>
                                    {[...Array(review.rating)].map((_, i) => <i key={i} className="bi bi-star-fill"></i>)}
                                </div>
                            </div>
                            <p style={{ color: '#475569', lineHeight: 1.6, margin: 0 }}>"{review.comment}"</p>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '5rem', textAlign: 'center' }}>
                <div style={{ marginBottom: '4rem' }}>
                    <p style={{ color: '#2563eb', fontWeight: 800, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.2em', marginBottom: '0.5rem' }}>Koleksi Lainnya</p>
                    <h2 style={{ fontSize: '3rem', fontWeight: 950, margin: 0, letterSpacing: '-0.02em' }}>Rekomendasi Untuk Anda</h2>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <div style={{ width: '100%', maxWidth: '1200px' }}>
                        <ProductList limit={3} horizontal isTerlaris={true} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
