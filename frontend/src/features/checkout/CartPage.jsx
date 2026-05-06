import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getOptimizedImage } from '../../services/imageHelper';

const CartPage = () => {
    const [cartItems, setCartItems] = useState([]);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const items = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartItems(items);
    }, []);

    const updateQuantity = (variantId, size, newQty) => {
        if (newQty < 1) return;
        const updatedCart = cartItems.map(item => 
            (item.variant_id === variantId && item.size === size) ? { ...item, quantity: newQty } : item
        );
        setCartItems(updatedCart);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
        window.dispatchEvent(new Event('cartUpdated'));
    };

    const removeItem = (variantId, size) => {
        const updatedCart = cartItems.filter(item => !(item.variant_id === variantId && item.size === size));
        setCartItems(updatedCart);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
        window.dispatchEvent(new Event('cartUpdated'));
    };

    const handleCheckout = () => {
        const user = localStorage.getItem('user');
        if (!user) {
            setShowAuthModal(true);
        } else {
            navigate('/checkout');
        }
    };

    const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const shipping = cartItems.length > 0 ? 25000 : 0;
    const total = subtotal + shipping;

    const formatPrice = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className="container" style={{ padding: '4rem 0 8rem 0' }}>
            <h1 style={{ fontSize: '3rem', fontWeight: 950, marginBottom: '4rem', letterSpacing: '-0.04em' }}>Keranjang Belanja</h1>
            
            {cartItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '6rem', background: '#f8fafc', borderRadius: '3rem', border: '1px dashed #e2e8f0' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>🛍️</div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>Keranjang Anda Kosong</h2>
                    <p style={{ color: '#64748b', marginBottom: '2.5rem' }}>Sepertinya Anda belum memilih produk favorit.</p>
                    <Link to="/" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>Mulai Belanja</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '4rem', alignItems: 'start' }}>
                    
                    {/* LEFT: ITEM LIST */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {cartItems.map((item) => (
                            <div key={`${item.variant_id}-${item.size}`} style={{ 
                                display: 'flex', 
                                gap: '2rem', 
                                padding: '1.5rem', 
                                background: 'white', 
                                borderRadius: '2rem', 
                                border: '1px solid #f1f5f9',
                                position: 'relative'
                            }}>
                                <div style={{ width: '140px', aspectRatio: '3/4', borderRadius: '1.5rem', overflow: 'hidden', flexShrink: 0, background: '#f8fafc' }}>
                                    <img src={getOptimizedImage(item.image_url, { width: 300 })} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '0.5rem 0' }}>
                                    <div>
                                        <h3 style={{ fontSize: '1.25rem', fontWeight: 850, marginBottom: '0.5rem', color: '#0f172a' }}>{item.name}</h3>
                                        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1rem' }}>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Warna: <span style={{ color: '#0f172a' }}>{item.color || 'Standard'}</span></span>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Ukuran: <span style={{ color: '#0f172a' }}>{item.size || 'M'}</span></span>
                                        </div>
                                        <p style={{ fontSize: '1.2rem', fontWeight: 900, color: '#2563eb' }}>{formatPrice(item.price)}</p>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', borderRadius: '1rem', padding: '0.3rem', gap: '1rem' }}>
                                            <button 
                                                onClick={() => updateQuantity(item.variant_id, item.size, item.quantity - 1)}
                                                style={{ width: '35px', height: '35px', borderRadius: '0.75rem', border: 'none', background: 'white', cursor: 'pointer', fontWeight: 800, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}
                                            >-</button>
                                            <span style={{ fontWeight: 900, fontSize: '1rem', minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                                            <button 
                                                onClick={() => updateQuantity(item.variant_id, item.size, item.quantity + 1)}
                                                style={{ width: '35px', height: '35px', borderRadius: '0.75rem', border: 'none', background: 'white', cursor: 'pointer', fontWeight: 800, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}
                                            >+</button>
                                        </div>
                                        
                                        <button 
                                            onClick={() => removeItem(item.variant_id, item.size)}
                                            style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 800, fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                        >
                                            <i className="bi bi-trash"></i> Hapus
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* RIGHT: SUMMARY CARD */}
                    <div style={{ position: 'sticky', top: '120px' }}>
                        <div style={{ 
                            background: '#0f172a', 
                            borderRadius: '2.5rem', 
                            padding: '2.5rem', 
                            color: 'white',
                            boxShadow: '0 30px 60px -12px rgba(15, 23, 42, 0.25)'
                        }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2rem' }}>Ringkasan Pesanan</h2>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.8, fontSize: '0.95rem' }}>
                                    <span>Total Harga ({cartItems.length} barang)</span>
                                    <span>{formatPrice(subtotal)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.8, fontSize: '0.95rem' }}>
                                    <span>Biaya Pengiriman</span>
                                    <span>{formatPrice(shipping)}</span>
                                </div>
                                <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '0.5rem 0' }}></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 900 }}>
                                    <span>Total Bayar</span>
                                    <span style={{ color: '#60a5fa' }}>{formatPrice(total)}</span>
                                </div>
                            </div>

                            <button 
                                onClick={handleCheckout}
                                style={{ 
                                    width: '100%', 
                                    height: '65px', 
                                    borderRadius: '1.25rem', 
                                    background: 'white', 
                                    color: '#0f172a', 
                                    border: 'none', 
                                    fontWeight: 900, 
                                    fontSize: '1.1rem', 
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                Lanjut ke Pembayaran
                            </button>
                            
                            <div style={{ marginTop: '1.5rem', textAlign: 'center', opacity: 0.6, fontSize: '0.8rem' }}>
                                <i className="bi bi-shield-lock" style={{ marginRight: '0.5rem' }}></i>
                                Pembayaran Aman & Terenkripsi
                            </div>
                        </div>
                    </div>

                </div>
            )}

            {/* Auth Warning Modal */}
            {showAuthModal && (
                <div style={{ 
                    position: 'fixed', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0, 
                    background: 'rgba(15, 23, 42, 0.7)', 
                    backdropFilter: 'blur(8px)',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    zIndex: 2000,
                    padding: '2rem'
                }}>
                    <div style={{ 
                        background: 'white', 
                        padding: '3.5rem', 
                        borderRadius: '3rem', 
                        maxWidth: '450px', 
                        width: '100%', 
                        textAlign: 'center',
                        boxShadow: '0 50px 100px -20px rgba(0,0,0,0.25)'
                    }}>
                        <div style={{ 
                            width: '80px', 
                            height: '80px', 
                            background: '#fef2f2', 
                            color: '#ef4444', 
                            borderRadius: '50%', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            fontSize: '2.5rem',
                            margin: '0 auto 2rem auto'
                        }}>
                            <i className="bi bi-person-lock"></i>
                        </div>
                        <h2 style={{ fontSize: '2rem', fontWeight: 950, marginBottom: '1rem', color: '#0f172a', letterSpacing: '-0.04em' }}>Login Diperlukan</h2>
                        <p style={{ color: '#64748b', fontSize: '1.1rem', marginBottom: '2.5rem', lineHeight: 1.5 }}>Silakan login terlebih dahulu untuk melanjutkan proses pembayaran dan menikmati layanan kami.</p>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <button 
                                onClick={() => navigate('/login', { state: { from: { pathname: '/checkout' } } })}
                                style={{ 
                                    width: '100%', 
                                    height: '60px', 
                                    borderRadius: '1.25rem', 
                                    background: '#000', 
                                    color: 'white', 
                                    border: 'none', 
                                    fontWeight: 800, 
                                    fontSize: '1.1rem', 
                                    cursor: 'pointer' 
                                }}
                            >
                                Login Sekarang
                            </button>
                            <button 
                                onClick={() => setShowAuthModal(false)}
                                style={{ 
                                    width: '100%', 
                                    height: '60px', 
                                    borderRadius: '1.25rem', 
                                    background: 'transparent', 
                                    color: '#64748b', 
                                    border: '1.5px solid #e2e8f0', 
                                    fontWeight: 800, 
                                    fontSize: '1.1rem', 
                                    cursor: 'pointer' 
                                }}
                            >
                                Nanti Saja
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CartPage;
