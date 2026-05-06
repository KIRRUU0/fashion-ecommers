import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import CitySelect from '../../components/CitySelect';

const ProfilePage = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        postalCode: ''
    });

    useEffect(() => {
        const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (savedUser.id) {
            setUser(savedUser);
            setFormData({
                name: savedUser.name || '',
                email: savedUser.email || '',
                phone: savedUser.phone || '',
                address: savedUser.address || '',
                city: savedUser.city || '',
                postalCode: savedUser.postalCode || ''
            });
        }
        setLoading(false);
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCityChange = (city) => {
        setFormData({ ...formData, city: city });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Update backend (only supported fields)
            const response = await api.put('/user/profile', {
                name: formData.name,
                phone: formData.phone,
                address: formData.address
            });
            
            // Combine with frontend-only fields (city, postalCode)
            const updatedUser = { 
                ...user, 
                ...formData,
                ...(response.data.user || {})
            };
            
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            
            // Notify other components (Navbar)
            window.dispatchEvent(new Event('authChanged'));
            
            setMessage('Profil berhasil diperbarui!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error("Update error:", error);
            alert('Gagal memperbarui profil. Pastikan data sudah benar.');
        }
    };

    if (loading) return <div className="container" style={{ padding: '5rem', textAlign: 'center' }}>Memuat profil...</div>;
    if (!user) return <div className="container" style={{ padding: '5rem', textAlign: 'center' }}>Silakan login untuk melihat profil.</div>;

    return (
        <div className="container" style={{ padding: '4rem 0 8rem 0' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '3rem', fontWeight: 950, marginBottom: '3rem', letterSpacing: '-0.04em' }}>Profil Saya</h1>
                
                {message && (
                    <div style={{ padding: '1rem 2rem', background: '#10b981', color: 'white', borderRadius: '1rem', marginBottom: '2rem', fontWeight: 700 }}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ background: '#f8fafc', padding: '3.5rem', borderRadius: '3rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Nama Lengkap</label>
                            <input name="name" type="text" value={formData.name} onChange={handleChange} required style={{ padding: '1rem 1.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '1rem' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Email</label>
                            <input name="email" type="email" readOnly value={formData.email} style={{ padding: '1rem 1.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '1rem', background: '#f1f5f9', color: '#94a3b8' }} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Nomor Telepon</label>
                        <input name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="08xx xxxx xxxx" style={{ padding: '1rem 1.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '1rem' }} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Alamat Lengkap</label>
                        <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Nama Jalan, Nomor Rumah, RT/RW" style={{ padding: '1rem 1.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '1rem', minHeight: '100px' }} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Kota</label>
                            <CitySelect value={formData.city} onChange={handleCityChange} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Kode Pos</label>
                            <input name="postalCode" type="text" value={formData.postalCode} onChange={handleChange} style={{ padding: '1rem 1.5rem', borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '1rem' }} />
                        </div>
                    </div>

                    <button type="submit" style={{ marginTop: '1.5rem', height: '65px', borderRadius: '1.5rem', background: '#000', color: 'white', border: 'none', fontWeight: 800, fontSize: '1rem', cursor: 'pointer' }}>Simpan Perubahan</button>
                </form>
            </div>
        </div>
    );
};

export default ProfilePage;
