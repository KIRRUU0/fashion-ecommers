import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const PaymentSimulation = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isPaid, setIsPaid] = useState(false);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Accept': 'application/json'
                    }
                });
                const data = await response.json();
                if (data.order) {
                    setOrder(data.order);
                } else {
                    navigate('/orders');
                }
            } catch (error) {
                console.error('Error fetching order:', error);
                navigate('/orders');
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [orderId, navigate]);

    const vaNumber = useMemo(() => {
        return "8806" + Math.random().toString().slice(2, 12);
    }, []);

    const handleConfirmPayment = () => {
        // Since backend already sets status to 'Diproses' on create,
        // we just simulate UI success and navigate.
        setIsPaid(true);
        setTimeout(() => navigate('/orders'), 2000);
    };

    const formatPrice = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency', currency: 'IDR', minimumFractionDigits: 0,
        }).format(amount);
    };

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontWeight: 800 }}>Memuat Detail Pembayaran...</div>;
    }

    if (!order) {
        return null;
    }

    return (
        <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 0' }}>
            <div style={{ width: '100%', maxWidth: '480px' }}>
                
                {isPaid ? (
                    <div style={{ textAlign: 'center', padding: '4rem', background: '#ecfdf5', borderRadius: '2.5rem', border: '1px solid #10b981' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1.25rem' }}>✅</div>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#065f46', marginBottom: '0.75rem' }}>Berhasil!</h2>
                        <p style={{ color: '#047857', fontSize: '0.9rem' }}>Terima kasih, pembayaran Anda telah kami terima.</p>
                    </div>
                ) : (
                    <div style={{ background: '#ffffff', borderRadius: '2.5rem', border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)' }}>
                        {/* Header Compact */}
                        <div style={{ background: '#0f172a', padding: '2.5rem 2rem', color: 'white', textAlign: 'center' }}>
                            <p style={{ opacity: 0.7, fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.15em' }}>Selesaikan Pembayaran</p>
                            <h2 style={{ fontSize: '2.25rem', fontWeight: 950, margin: 0, color: '#60a5fa' }}>{formatPrice(order.total)}</h2>
                            <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', opacity: 0.6 }}>Order ID: {order.id}</p>
                        </div>

                        {/* Instruction Content */}
                        <div style={{ padding: '2.5rem 2rem' }}>
                            <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.5rem', background: '#f8fafc', borderRadius: '1.25rem', border: '1px solid #e2e8f0' }}>
                                    <i className="bi bi-bank" style={{ color: '#2563eb', fontSize: '1.1rem' }}></i>
                                    <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                                        {((order.shipping_address?.payment_partner || order.shippingAddress?.paymentPartner) || 'BCA').toUpperCase()}
                                    </span>
                                </div>
                            </div>

                            <div style={{ background: '#f8fafc', padding: '1.75rem', borderRadius: '1.75rem', textAlign: 'center', marginBottom: '2.5rem' }}>
                                <p style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: '0.5rem', fontWeight: 800, letterSpacing: '0.05em' }}>NOMOR VIRTUAL ACCOUNT</p>
                                <h3 style={{ fontSize: '1.75rem', fontWeight: 950, color: '#2563eb', letterSpacing: '0.05em', margin: 0 }}>{vaNumber}</h3>
                                <button style={{ marginTop: '0.5rem', background: 'none', border: 'none', color: '#2563eb', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer' }}>
                                    <i className="bi bi-files"></i> SALIN
                                </button>
                            </div>

                            <div style={{ marginBottom: '2.5rem' }}>
                                <h4 style={{ fontSize: '0.9rem', fontWeight: 900, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <i className="bi bi-info-circle"></i> Cara Pembayaran
                                </h4>
                                <ul style={{ paddingLeft: '1.1rem', color: '#475569', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', lineHeight: 1.5 }}>
                                    <li>Buka aplikasi Mobile Banking / ATM.</li>
                                    <li>Pilih <b>Transfer &gt; Virtual Account</b>.</li>
                                    <li>Masukkan nomor Virtual Account di atas.</li>
                                    <li>Pastikan nominal tagihan sudah sesuai.</li>
                                </ul>
                            </div>

                            <button 
                                onClick={handleConfirmPayment}
                                style={{ 
                                    width: '100%', 
                                    height: '60px', 
                                    borderRadius: '1.25rem', 
                                    background: '#000', 
                                    color: 'white', 
                                    border: 'none', 
                                    fontWeight: 900, 
                                    fontSize: '1rem', 
                                    cursor: 'pointer',
                                    transition: 'all 0.3s'
                                }}
                            >
                                Bayar Sekarang
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentSimulation;
