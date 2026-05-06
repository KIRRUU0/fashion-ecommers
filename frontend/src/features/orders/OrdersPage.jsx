import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOptimizedImage } from '../../services/imageHelper';
import api from '../../services/api';

const OrdersPage = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('Semua');

    useEffect(() => {
        document.title = "Pesanan Saya | FashionLab";
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/orders');
            if (response.data.orders) {
                setOrders(response.data.orders);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderToCancel, setOrderToCancel] = useState(null);
    const [orderToConfirm, setOrderToConfirm] = useState(null);
    const [orderToReview, setOrderToReview] = useState(null);
    const [reviewForm, setReviewForm] = useState({}); // { productId: { rating, comment } }
    const [showThanks, setShowThanks] = useState(false);

    const formatPrice = (amount) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Diproses': return { bg: '#fff7ed', text: '#ea580c' };
            case 'Dikirim': return { bg: '#eff6ff', text: '#2563eb' };
            case 'Selesai': return { bg: '#f0fdf4', text: '#16a34a' };
            case 'Dibatalkan': return { bg: '#fef2f2', text: '#ef4444' };
            default: return { bg: '#f8fafc', text: '#64748b' };
        }
    };

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            await api.patch(`/orders/${orderId}/status`, { status: newStatus });

            const updatedOrders = orders.map(order => {
                if (order.id === orderId) return { ...order, status: newStatus };
                return order;
            });
            setOrders(updatedOrders);
            
            // Notify other components (Navbar)
            window.dispatchEvent(new Event('ordersUpdated'));
            
            if (selectedOrder?.id === orderId) setSelectedOrder({ ...selectedOrder, status: newStatus });
            
            // Handle transitions
            if (newStatus === 'Dibatalkan') setOrderToCancel(null);
            if (newStatus === 'Selesai') {
                setOrderToConfirm(null);
                const order = updatedOrders.find(o => o.id === orderId);
                setOrderToReview(order);
                // Initialize review form
                const initialForm = {};
                order.items.forEach(item => {
                    initialForm[item.id] = { rating: 5, comment: '' };
                });
                setReviewForm(initialForm);
            }
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Terjadi kesalahan saat memperbarui status pesanan.');
        }
    };

    const handleSubmitReviews = () => {
        const allReviews = JSON.parse(localStorage.getItem('product_reviews') || '{}');
        const user = JSON.parse(localStorage.getItem('user') || '{ "name": "Pelanggan" }');

        Object.keys(reviewForm).forEach(productId => {
            if (!allReviews[productId]) allReviews[productId] = [];
            allReviews[productId].push({
                id: Date.now() + Math.random(),
                user: user.name,
                rating: reviewForm[productId].rating,
                comment: reviewForm[productId].comment || 'Puas dengan produknya!',
                date: new Date().toISOString()
            });
        });

        localStorage.setItem('product_reviews', JSON.stringify(allReviews));
        setOrderToReview(null);
        setShowThanks(true);
        
        // Auto redirect after 3 seconds
        setTimeout(() => {
            navigate('/');
        }, 3000);
    };

    const filteredOrders = filter === 'Semua' ? orders : orders.filter(o => o.status === filter);

    return (
        <div className="container" style={{ padding: '4rem 0 8rem 0' }}>
            <div style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '3.5rem', fontWeight: 950, letterSpacing: '-0.05em', marginBottom: '0.5rem' }}>Pesanan Saya</h1>
                <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Pantau status pengiriman dan riwayat belanja Anda.</p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '3rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1.5rem', overflowX: 'auto', scrollbarWidth: 'none' }}>
                {['Semua', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'].map(tab => (
                    <button 
                        key={tab} 
                        onClick={() => setFilter(tab)}
                        style={{ 
                            padding: '0.75rem 1.75rem', 
                            borderRadius: '1.25rem', 
                            border: 'none', 
                            background: filter === tab ? '#000' : '#f1f5f9',
                            color: filter === tab ? 'white' : '#64748b',
                            fontWeight: 800,
                            cursor: 'pointer',
                            transition: 'all 0.3s',
                            whiteSpace: 'nowrap',
                            fontSize: '0.9rem'
                        }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {filteredOrders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '8rem 2rem', background: '#f8fafc', borderRadius: '3rem', border: '1px dashed #e2e8f0' }}>
                    <i className="bi bi-box-seam" style={{ fontSize: '4rem', color: '#cbd5e1', display: 'block', marginBottom: '2rem' }}></i>
                    <h3 style={{ fontWeight: 900, fontSize: '1.5rem', marginBottom: '1rem' }}>Belum ada pesanan {filter !== 'Semua' ? filter : ''}</h3>
                    <p style={{ color: '#64748b' }}>Ayo mulai belanja dan temukan koleksi terbaik kami.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(450px, 1fr))', gap: '2rem' }}>
                    {filteredOrders.map((order) => {
                        const statusStyle = getStatusColor(order.status);
                        return (
                            <div key={order.id} style={{ 
                                background: 'white', 
                                border: '1px solid #f1f5f9', 
                                borderRadius: '2.5rem', 
                                padding: '2rem', 
                                display: 'flex', 
                                flexDirection: 'column',
                                boxShadow: '0 10px 30px rgba(0,0,0,0.02)',
                                transition: 'all 0.3s'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid #f8fafc', paddingBottom: '1.5rem' }}>
                                    <div>
                                        <p style={{ fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.25rem', letterSpacing: '0.05em' }}>ID Pesanan</p>
                                        <h4 style={{ margin: 0, fontWeight: 950, fontSize: '1.1rem' }}>#{order.id}</h4>
                                    </div>
                                    <span style={{ padding: '0.5rem 1rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 800, background: statusStyle.bg, color: statusStyle.text }}>
                                        {order.status}
                                    </span>
                                </div>

                                <div 
                                    onClick={() => setSelectedOrder(order)}
                                    style={{ flex: 1, cursor: 'pointer', transition: 'all 0.2s' }}
                                    onMouseEnter={(e) => e.currentTarget.style.opacity = '0.7'}
                                    onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                                >
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
                                        {order.items.slice(0, 2).map((item, idx) => (
                                            <div key={idx} style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                                                <div style={{ width: '60px', height: '80px', borderRadius: '1rem', overflow: 'hidden', flexShrink: 0, background: '#f8fafc' }}>
                                                    <img 
                                                        src={getOptimizedImage(item.image_url || item.image)} 
                                                        alt={item.name} 
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                        onError={(e) => { e.target.src = 'https://placehold.co/400x600/f8fafc/94a3b8?text=Produk'; }}
                                                    />
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <h4 style={{ fontWeight: 850, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{item.name}</h4>
                                                    <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0, fontWeight: 600 }}>{item.quantity}x • {formatPrice(item.price)}</p>
                                                </div>
                                            </div>
                                        ))}
                                        {order.items.length > 2 && (
                                            <p style={{ fontSize: '0.8rem', color: '#2563eb', fontWeight: 800, margin: 0 }}>+{order.items.length - 2} produk lainnya</p>
                                        )}
                                    </div>
                                </div>

                                <div style={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center', 
                                    paddingTop: '2rem', 
                                    borderTop: '1.5px solid #f8fafc', 
                                    marginTop: 'auto' 
                                }}>
                                    <div>
                                        <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.75rem', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Bayar</p>
                                        <p style={{ margin: 0, fontWeight: 950, fontSize: '1.5rem', color: '#0f172a', letterSpacing: '-0.02em' }}>{formatPrice(order.total)}</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.85rem' }}>
                                        {order.status === 'Diproses' && (
                                            <>
                                                <button 
                                                    onClick={() => setOrderToCancel(order)}
                                                    style={{ padding: '0.85rem 1.5rem', borderRadius: '1.25rem', border: 'none', background: '#fee2e2', color: '#ef4444', fontWeight: 850, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.3s' }}
                                                    onMouseEnter={(e) => e.target.style.background = '#fecaca'}
                                                    onMouseLeave={(e) => e.target.style.background = '#fee2e2'}
                                                >
                                                    Batalkan
                                                </button>
                                                <button 
                                                    onClick={() => handleUpdateStatus(order.id, 'Dikirim')}
                                                    style={{ padding: '0.85rem 1.5rem', borderRadius: '1.25rem', border: 'none', background: 'rgba(37, 99, 235, 0.08)', color: '#2563eb', fontWeight: 850, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.3s' }}
                                                    onMouseEnter={(e) => e.target.style.background = 'rgba(37, 99, 235, 0.15)'}
                                                    onMouseLeave={(e) => e.target.style.background = 'rgba(37, 99, 235, 0.08)'}
                                                >
                                                    Kirim
                                                </button>
                                            </>
                                        )}

                                        {order.status === 'Dikirim' && (
                                            <button 
                                                onClick={() => setOrderToConfirm(order)}
                                                style={{ padding: '0.85rem 1.5rem', borderRadius: '1.25rem', border: 'none', background: '#000', color: 'white', fontWeight: 850, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.3s' }}
                                                onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                                                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                                            >
                                                Terima Pesanan
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Cancel Confirmation Modal */}
            {orderToCancel && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(8px)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '400px', borderRadius: '3rem', padding: '3.5rem', textAlign: 'center', boxShadow: '0 50px 100px -20px rgba(0,0,0,0.25)' }}>
                        <div style={{ width: '80px', height: '80px', background: '#fef2f2', color: '#ef4444', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', margin: '0 auto 2rem auto' }}>
                            <i className="bi bi-exclamation-circle"></i>
                        </div>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 950, marginBottom: '1rem', color: '#0f172a', letterSpacing: '-0.04em' }}>Batalkan Pesanan?</h2>
                        <p style={{ color: '#64748b', fontSize: '1rem', marginBottom: '2.5rem', lineHeight: 1.5 }}>Apakah Anda yakin ingin membatalkan pesanan ini? Tindakan ini tidak dapat dibatalkan.</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <button onClick={() => handleUpdateStatus(orderToCancel.id, 'Dibatalkan')} style={{ width: '100%', height: '60px', borderRadius: '1.25rem', background: '#ef4444', color: 'white', border: 'none', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' }}>Ya, Batalkan Pesanan</button>
                            <button onClick={() => setOrderToCancel(null)} style={{ width: '100%', height: '60px', borderRadius: '1.25rem', background: 'transparent', color: '#64748b', border: '1.5px solid #e2e8f0', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' }}>Tidak, Kembali</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirm Receipt Modal */}
            {orderToConfirm && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(8px)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '400px', borderRadius: '3rem', padding: '3.5rem', textAlign: 'center', boxShadow: '0 50px 100px -20px rgba(0,0,0,0.25)' }}>
                        <div style={{ width: '80px', height: '80px', background: '#f0fdf4', color: '#16a34a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', margin: '0 auto 2rem auto' }}>
                            <i className="bi bi-patch-check"></i>
                        </div>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 950, marginBottom: '1rem', color: '#0f172a', letterSpacing: '-0.04em' }}>Pesanan Diterima?</h2>
                        <p style={{ color: '#64748b', fontSize: '1rem', marginBottom: '2.5rem', lineHeight: 1.5 }}>Pastikan produk sudah Anda terima dengan baik. Setelah ini, Anda dapat memberikan ulasan produk.</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <button onClick={() => handleUpdateStatus(orderToConfirm.id, 'Selesai')} style={{ width: '100%', height: '60px', borderRadius: '1.25rem', background: '#000', color: 'white', border: 'none', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' }}>Ya, Saya Sudah Terima</button>
                            <button onClick={() => setOrderToConfirm(null)} style={{ width: '100%', height: '60px', borderRadius: '1.25rem', background: 'transparent', color: '#64748b', border: '1.5px solid #e2e8f0', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' }}>Batal</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Review Modal */}
            {orderToReview && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(12px)', zIndex: 4000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '550px', borderRadius: '3rem', padding: '3.5rem', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 50px 100px -20px rgba(0,0,0,0.3)' }}>
                        <h2 style={{ fontSize: '2.25rem', fontWeight: 950, marginBottom: '1rem', color: '#0f172a', letterSpacing: '-0.04em' }}>Berikan Ulasan</h2>
                        <p style={{ color: '#64748b', marginBottom: '3rem', fontWeight: 500 }}>Bagikan pengalaman Anda menggunakan produk kami.</p>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
                            {orderToReview.items.map((item) => (
                                <div key={item.id} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '2.5rem' }}>
                                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: '2rem' }}>
                                        <img src={getOptimizedImage(item.image_url || item.image, { width: 100 })} style={{ width: '60px', height: '80px', borderRadius: '1rem', objectFit: 'cover' }} />
                                        <div>
                                            <h4 style={{ fontWeight: 850, fontSize: '1rem', margin: '0 0 0.25rem 0' }}>{item.name}</h4>
                                            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>Varian: {item.color} | {item.size}</p>
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: '2rem' }}>
                                        <p style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8', marginBottom: '1rem', letterSpacing: '0.05em' }}>Kualitas Produk</p>
                                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <button key={star} onClick={() => setReviewForm({ ...reviewForm, [item.id]: { ...reviewForm[item.id], rating: star } })} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: '1.75rem', color: star <= (reviewForm[item.id]?.rating || 0) ? '#fbbf24' : '#e2e8f0', transition: 'transform 0.2s' }}>
                                                    <i className={`bi bi-star${star <= (reviewForm[item.id]?.rating || 0) ? '-fill' : ''}`}></i>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8', marginBottom: '1rem', letterSpacing: '0.05em' }}>Komentar Anda</p>
                                        <textarea placeholder="Tulis ulasan Anda di sini..." value={reviewForm[item.id]?.comment || ''} onChange={(e) => setReviewForm({ ...reviewForm, [item.id]: { ...reviewForm[item.id], comment: e.target.value } })} style={{ width: '100%', minHeight: '100px', padding: '1.25rem', borderRadius: '1.25rem', border: '1.5px solid #f1f5f9', background: '#f8fafc', fontSize: '1rem', outline: 'none', resize: 'none' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: '3rem', display: 'flex', gap: '1rem' }}>
                            <button onClick={handleSubmitReviews} style={{ flex: 2, height: '65px', borderRadius: '1.5rem', background: '#000', color: 'white', border: 'none', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' }}>Kirim Semua Ulasan</button>
                            <button onClick={() => navigate('/')} style={{ flex: 1, height: '65px', borderRadius: '1.5rem', background: 'transparent', color: '#64748b', border: '1.5px solid #e2e8f0', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' }}>Nanti Saja</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Thank You Modal */}
            {showThanks && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(15px)', zIndex: 5000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '450px', borderRadius: '3.5rem', padding: '4rem', textAlign: 'center', boxShadow: '0 50px 100px -20px rgba(0,0,0,0.4)', animation: 'thanksModalPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}>
                        <div style={{ width: '100px', height: '100px', background: '#f0fdf4', color: '#10b981', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', margin: '0 auto 2.5rem auto' }}>
                            <i className="bi bi-heart-fill"></i>
                        </div>
                        <h2 style={{ fontSize: '2.25rem', fontWeight: 950, marginBottom: '1.25rem', color: '#0f172a', letterSpacing: '-0.05em' }}>Terima Kasih!</h2>
                        <p style={{ color: '#64748b', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: '2.5rem', fontWeight: 500 }}>Ulasan Anda sangat berarti bagi kami dan pelanggan lainnya. Anda akan diarahkan ke beranda dalam sekejap...</p>
                        <div style={{ width: '40px', height: '40px', border: '4px solid #f1f5f9', borderTop: '4px solid #2563eb', borderRadius: '50%', margin: '0 auto', animation: 'thanksSpinner 1s linear infinite' }}></div>
                    </div>
                    <style>{`
                        @keyframes thanksModalPop {
                            from { transform: scale(0.8); opacity: 0; }
                            to { transform: scale(1); opacity: 1; }
                        }
                        @keyframes thanksSpinner {
                            to { transform: rotate(360deg); }
                        }
                    `}</style>
                </div>
            )}

            {/* Detail Modal */}
            {selectedOrder && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(8px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '550px', borderRadius: '3rem', padding: '3.5rem', position: 'relative', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 50px 100px -20px rgba(0,0,0,0.25)' }}>
                        <button onClick={() => setSelectedOrder(null)} style={{ position: 'absolute', top: '2rem', right: '2rem', border: 'none', background: '#f1f5f9', width: '45px', height: '45px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="bi bi-x-lg"></i></button>
                        <h2 style={{ fontWeight: 950, fontSize: '2rem', marginBottom: '2.5rem', letterSpacing: '-0.03em' }}>Detail Pesanan</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                            <div>
                                <h4 style={{ fontWeight: 850, fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '1.5rem', color: '#94a3b8', letterSpacing: '0.1em' }}>Item Pesanan</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                    {selectedOrder.items.map((item, idx) => (
                                        <div key={idx} style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                            <div style={{ width: '70px', height: '95px', borderRadius: '1.25rem', overflow: 'hidden', flexShrink: 0, background: '#f8fafc' }}>
                                                <img src={getOptimizedImage(item.image_url || item.image)} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = 'https://placehold.co/400x600/f8fafc/94a3b8?text=Produk'; }} />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <h4 style={{ fontWeight: 900, fontSize: '1rem', marginBottom: '0.3rem' }}>{item.name}</h4>
                                                <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0, fontWeight: 700 }}>{item.quantity} x {formatPrice(item.price)}</p>
                                                <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Ukuran: {item.size || 'M'} | Warna: {item.color || 'Standard'}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div style={{ padding: '2rem', background: '#f8fafc', borderRadius: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                    <span style={{ color: '#64748b', fontWeight: 700 }}>Metode Pembayaran</span>
                                    <span style={{ fontWeight: 800, color: '#0f172a' }}>{selectedOrder.shipping_address?.payment_partner?.toUpperCase() || 'Bank Transfer'}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                    <span style={{ color: '#64748b', fontWeight: 700 }}>Layanan Pengiriman</span>
                                    <span style={{ fontWeight: 800, color: '#0f172a' }}>{selectedOrder.shipping_courier?.toUpperCase() || 'JNE Reg'}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                    <span style={{ color: '#64748b', fontWeight: 700 }}>Tanggal Pesanan</span>
                                    <span style={{ fontWeight: 800, color: '#0f172a' }}>{new Date(selectedOrder.created_at || selectedOrder.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                </div>
                            </div>
                            <div style={{ borderTop: '2px solid #f8fafc', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 850, fontSize: '1.1rem' }}>Total Pembayaran</span>
                                <span style={{ fontWeight: 950, fontSize: '1.75rem', color: '#2563eb' }}>{formatPrice(selectedOrder.total)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrdersPage;
