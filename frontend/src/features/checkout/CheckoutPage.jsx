import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { indonesianCities } from '../../data/cities';
import CitySelect from '../../components/CitySelect';

const CheckoutPage = () => {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState(() => {
        const items = JSON.parse(localStorage.getItem('cart') || '[]');
        return items;
    });
    const [voucher, setVoucher] = useState('');
    const [discount, setDiscount] = useState(0);
    const [isVoucherApplied, setIsVoucherApplied] = useState(false);
    const [formData, setFormData] = useState(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return {
            name: user.name || '',
            phone: user.phone || '',
            address: user.address || '',
            city: user.city || '',
            postalCode: user.postalCode || '',
            shippingMethod: 'jne',
            paymentMethod: 'bank_transfer',
            paymentPartner: 'bca'
        };
    });

    useEffect(() => {
        const user = localStorage.getItem('user');
        if (!user) {
            navigate('/login', { state: { from: { pathname: '/checkout' } } });
            return;
        }

        if (cartItems.length === 0) {
            navigate('/cart');
        }
    }, [cartItems, navigate]);

    const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const shippingPrices = { jne: 25000, tiki: 22000, pos: 20000, instant: 50000 };
    const shipping = shippingPrices[formData.shippingMethod] || 0;
    const total = subtotal + shipping - discount;

    const applyVoucher = () => {
        if (voucher.toUpperCase() === 'FASHIONLAB') {
            setDiscount(subtotal * 0.1);
            setIsVoucherApplied(true);
        } else {
            alert('Voucher tidak valid');
        }
    };

    const paymentPartners = {
        bank_transfer: [
            { id: 'bca', name: 'BCA Virtual Account' },
            { id: 'mandiri', name: 'Mandiri Bill Payment' },
            { id: 'bni', name: 'BNI Virtual Account' },
            { id: 'bri', name: 'BRI Virtual Account' }
        ],
        e_wallet: [
            { id: 'gopay', name: 'GoPay / GoPay Later' },
            { id: 'ovo', name: 'OVO' },
            { id: 'dana', name: 'DANA' },
            { id: 'shopeepay', name: 'ShopeePay' }
        ],
        credit_card: [
            { id: 'visa', name: 'Visa' },
            { id: 'mastercard', name: 'Mastercard' }
        ],
        cod: [
            { id: 'cod_cash', name: 'Bayar Tunai saat Kurir Tiba' }
        ]
    };

    const handlePaymentMethodChange = (methodId) => {
        setFormData({
            ...formData, 
            paymentMethod: methodId, 
            paymentPartner: paymentPartners[methodId][0].id 
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const orderPayload = {
            items: cartItems.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image || item.image_url
            })),
            shipping_courier: formData.shippingMethod,
            shipping_price: shipping,
            total_amount: total,
            payment_method: formData.paymentMethod,
            payment_partner: formData.paymentPartner,
            destination: {
                name: formData.name,
                phone: formData.phone,
                address: formData.address,
                city: formData.city,
                postal_code: formData.postalCode
            }
        };

        try {
            console.log('Sending order payload:', orderPayload);
            const token = localStorage.getItem('auth_token');
            const response = await fetch('http://127.0.0.1:8000/api/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                },
                body: JSON.stringify(orderPayload)
            });

            console.log('Response status:', response.status);

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || 'Gagal membuat pesanan');
            }

            const result = await response.json();
            
            // Clear local cart
            localStorage.removeItem('cart');
            window.dispatchEvent(new Event('cartUpdated'));
            
            // Navigate to simulation or orders
            navigate(`/payment-simulation/${result.order.id}`);
        } catch (error) {
            alert(error.message);
            console.error('Checkout error:', error);
        }
    };

    const formatPrice = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency', currency: 'IDR', minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className="container" style={{ padding: '4rem 0 8rem 0' }}>
            <h1 style={{ fontSize: '3rem', fontWeight: 950, marginBottom: '4rem', letterSpacing: '-0.04em' }}>Checkout</h1>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '5rem', alignItems: 'start' }}>
                
                {/* LEFT COLUMN */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
                    
                    {/* 1. SHIPPING INFO */}
                    <div style={{ background: '#f8fafc', padding: '3rem', borderRadius: '3rem' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <i className="bi bi-geo-alt" style={{ color: '#2563eb' }}></i> Informasi Pengiriman
                        </h2>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                            <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="Nama Penerima" style={{ padding: '1rem 1.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '1rem' }} />
                            <input type="tel" required value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} placeholder="Nomor Telepon" style={{ padding: '1rem 1.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '1rem' }} />
                        </div>
                        <textarea required value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} placeholder="Alamat Lengkap" style={{ width: '100%', padding: '1.25rem 1.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', minHeight: '100px', marginBottom: '1.5rem', fontSize: '1rem' }} />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <CitySelect 
                                value={formData.city} 
                                onChange={(city) => setFormData({...formData, city})} 
                            />
                            <input type="text" required value={formData.postalCode} onChange={(e) => setFormData({...formData, postalCode: e.target.value})} placeholder="Kode Pos" style={{ padding: '1rem 1.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '1rem' }} />
                        </div>
                    </div>

                    {/* 2. SHIPPING METHOD */}
                    <div style={{ background: '#ffffff', padding: '3rem', borderRadius: '3rem', border: '1px solid #f1f5f9' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <i className="bi bi-truck" style={{ color: '#2563eb' }}></i> Pilih Pengiriman
                        </h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                            {[
                                { id: 'jne', name: 'JNE Reg', price: 25000 },
                                { id: 'tiki', name: 'TIKI Reg', price: 22000 },
                                { id: 'pos', name: 'POS Indo', price: 20000 },
                                { id: 'instant', name: 'Instant', price: 50000 }
                            ].map(method => (
                                <div 
                                    key={method.id} 
                                    onClick={() => setFormData({...formData, shippingMethod: method.id})}
                                    style={{ 
                                        padding: '1.25rem', borderRadius: '1.25rem', border: '2px solid', 
                                        borderColor: formData.shippingMethod === method.id ? '#2563eb' : '#f1f5f9', 
                                        background: formData.shippingMethod === method.id ? 'rgba(37,99,235,0.05)' : 'white', 
                                        cursor: 'pointer', textAlign: 'center'
                                    }}
                                >
                                    <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{method.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{formatPrice(method.price)}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 3. PAYMENT METHOD & PARTNER SELECTION */}
                    <div style={{ background: '#ffffff', padding: '3rem', borderRadius: '3rem', border: '1px solid #f1f5f9' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <i className="bi bi-credit-card" style={{ color: '#2563eb' }}></i> Metode Pembayaran
                        </h2>
                        
                        {/* High-level Categories */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
                            {[
                                { id: 'bank_transfer', label: 'Transfer Bank', icon: 'bi-bank' },
                                { id: 'e_wallet', label: 'E-Wallet', icon: 'bi-wallet2' },
                                { id: 'credit_card', label: 'Kartu Kredit', icon: 'bi-credit-card' },
                                { id: 'cod', label: 'COD', icon: 'bi-cash-coin' }
                            ].map(method => (
                                <div 
                                    key={method.id} 
                                    onClick={() => handlePaymentMethodChange(method.id)}
                                    style={{ 
                                        padding: '1.5rem', borderRadius: '1.5rem', border: '2px solid', 
                                        borderColor: formData.paymentMethod === method.id ? '#2563eb' : '#f1f5f9', 
                                        background: formData.paymentMethod === method.id ? 'rgba(37,99,235,0.05)' : 'white', 
                                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1.25rem'
                                    }}
                                >
                                    <i className={`bi ${method.icon}`} style={{ fontSize: '1.5rem', color: '#2563eb' }}></i>
                                    <span style={{ fontWeight: 800 }}>{method.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Partner Selection (Specific Bank/Wallet) */}
                        <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: '2rem' }}>
                            <p style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>
                                Pilih {formData.paymentMethod === 'bank_transfer' ? 'Bank' : 'Penyedia'}
                            </p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                {paymentPartners[formData.paymentMethod].map(partner => (
                                    <div 
                                        key={partner.id}
                                        onClick={() => setFormData({...formData, paymentPartner: partner.id})}
                                        style={{ 
                                            padding: '1rem 1.5rem', borderRadius: '1rem', border: '1px solid',
                                            borderColor: formData.paymentPartner === partner.id ? '#2563eb' : '#e2e8f0',
                                            background: formData.paymentPartner === partner.id ? 'white' : 'transparent',
                                            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem',
                                            boxShadow: formData.paymentPartner === partner.id ? '0 5px 15px rgba(0,0,0,0.05)' : 'none'
                                        }}
                                    >
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: formData.paymentPartner === partner.id ? '#2563eb' : '#e2e8f0' }}></div>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: formData.paymentPartner === partner.id ? '#0f172a' : '#64748b' }}>{partner.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: SUMMARY */}
                <div style={{ position: 'sticky', top: '120px' }}>
                    <div style={{ background: '#0f172a', borderRadius: '3rem', padding: '3rem', color: 'white' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2.5rem' }}>Ringkasan Pesanan</h2>
                        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '1.5rem', border: '1px dashed rgba(255,255,255,0.2)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                <i className="bi bi-ticket-perforated" style={{ color: '#60a5fa' }}></i>
                                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Promo Tersedia</span>
                            </div>
                            <code style={{ background: 'white', color: '#0f172a', padding: '0.4rem 0.8rem', borderRadius: '0.5rem', fontWeight: 900, fontSize: '0.9rem' }}>FASHIONLAB</code>
                        </div>
                        <div style={{ marginBottom: '2.5rem', display: 'flex', gap: '0.5rem' }}>
                            <input type="text" value={voucher} onChange={(e) => setVoucher(e.target.value)} placeholder="Masukkan kode" style={{ flex: 1, padding: '1.1rem', borderRadius: '1.25rem', border: 'none', background: 'rgba(255,255,255,0.1)', color: 'white', fontWeight: 700 }} />
                            <button type="button" onClick={applyVoucher} style={{ padding: '0 1.5rem', borderRadius: '1.25rem', border: 'none', background: isVoucherApplied ? '#10b981' : '#2563eb', color: 'white', fontWeight: 800, cursor: 'pointer' }}>{isVoucherApplied ? 'Ok' : 'Pakai'}</button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '3rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '2.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.7 }}><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.7 }}><span>Pengiriman</span><span>{formatPrice(shipping)}</span></div>
                            {discount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981' }}><span>Diskon</span><span>-{formatPrice(discount)}</span></div>}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.75rem', fontWeight: 950, marginTop: '1rem' }}><span>Total</span><span style={{ color: '#60a5fa' }}>{formatPrice(total)}</span></div>
                        </div>
                        <button type="submit" style={{ width: '100%', height: '75px', borderRadius: '1.5rem', background: 'white', color: '#0f172a', border: 'none', fontWeight: 950, fontSize: '1.25rem', cursor: 'pointer' }}>Bayar Sekarang</button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CheckoutPage;
