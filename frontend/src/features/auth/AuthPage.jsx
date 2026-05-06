import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import api from '../../services/api';

const AuthPage = () => {
    const [mode, setMode] = useState('login'); // login, register, forgot
    const [forgotStep, setForgotStep] = useState(1); // 1: Email, 2: OTP, 3: Reset
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        otp: '',
        password: '',
        password_confirmation: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            if (mode === 'forgot') {
                if (forgotStep === 1) {
                    await api.post('/forgot-password', { email: formData.email });
                    setForgotStep(2);
                    setSuccess('OTP telah dikirim ke email Anda. (Cek simulasi: 123456)');
                } else if (forgotStep === 2) {
                    await api.post('/verify-otp', { email: formData.email, otp: formData.otp });
                    setForgotStep(3);
                } else if (forgotStep === 3) {
                    await api.post('/reset-password', {
                        email: formData.email,
                        otp: formData.otp,
                        password: formData.password,
                        password_confirmation: formData.password_confirmation
                    });
                    setMode('login');
                    setForgotStep(1);
                    setSuccess('Password berhasil diubah! Silakan login.');
                }
                return;
            }

            const endpoint = mode === 'login' ? '/login' : '/register';
            const response = await api.post(endpoint, formData);
            const { token, user } = response.data;
            
            localStorage.setItem('auth_token', token);
            localStorage.setItem('user', JSON.stringify(user));
            window.dispatchEvent(new Event('authChanged'));

            const from = location.state?.from?.pathname || '/';
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Terjadi kesalahan. Silakan coba lagi.');
            if (err.response?.data?.errors) {
                const firstError = Object.values(err.response.data.errors)[0][0];
                setError(firstError);
            }
        } finally {
            setLoading(false);
        }
    };

    const renderForgotFlow = () => {
        if (forgotStep === 1) {
            return (
                <>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 950, letterSpacing: '-0.04em', color: '#0f172a', marginBottom: '0.75rem' }}>Lupa Password?</h1>
                    <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: 500, marginBottom: '3rem' }}>Masukkan email Anda untuk menerima kode OTP.</p>
                    <form onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Email</label>
                            <div style={{ position: 'relative' }}>
                                <i className="bi bi-envelope" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="andi@example.com" required autoComplete="email" style={{ width: '100%', padding: '1rem 1.25rem 1rem 3rem', borderRadius: '1.25rem', border: '1.5px solid #f1f5f9', background: '#f8fafc', fontSize: '1rem', outline: 'none' }} />
                            </div>
                        </div>
                        <button type="submit" disabled={loading} style={{ width: '100%', height: '60px', borderRadius: '1.25rem', background: '#000', color: 'white', border: 'none', fontWeight: 900, fontSize: '1.1rem', marginTop: '1rem', cursor: 'pointer' }}>
                            {loading ? 'Mengirim...' : 'Kirim Kode OTP'}
                        </button>
                    </form>
                </>
            );
        }
        if (forgotStep === 2) {
            return (
                <>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 950, letterSpacing: '-0.04em', color: '#0f172a', marginBottom: '0.75rem' }}>Verifikasi OTP</h1>
                    <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: 500, marginBottom: '3rem' }}>Masukkan 6 digit kode yang kami kirim ke {formData.email}</p>
                    <form onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Kode OTP</label>
                            <div style={{ position: 'relative' }}>
                                <i className="bi bi-shield-lock" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
                                <input type="text" name="otp" value={formData.otp} onChange={handleChange} placeholder="123456" maxLength={6} required style={{ width: '100%', padding: '1rem 1.25rem 1rem 3rem', borderRadius: '1.25rem', border: '1.5px solid #f1f5f9', background: '#f8fafc', fontSize: '1.5rem', fontWeight: 900, letterSpacing: '0.5em', textAlign: 'center', outline: 'none' }} />
                            </div>
                        </div>
                        <button type="submit" disabled={loading} style={{ width: '100%', height: '60px', borderRadius: '1.25rem', background: '#000', color: 'white', border: 'none', fontWeight: 900, fontSize: '1.1rem', marginTop: '1rem', cursor: 'pointer' }}>
                            {loading ? 'Memverifikasi...' : 'Verifikasi Kode'}
                        </button>
                    </form>
                </>
            );
        }
        if (forgotStep === 3) {
            return (
                <>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 950, letterSpacing: '-0.04em', color: '#0f172a', marginBottom: '0.75rem' }}>Password Baru</h1>
                    <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: 500, marginBottom: '3rem' }}>Silakan buat password baru untuk akun Anda.</p>
                    <form onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Password Baru</label>
                            <div style={{ position: 'relative' }}>
                                <i className="bi bi-lock" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
                                <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" required autoComplete="new-password" style={{ width: '100%', padding: '1rem 1.25rem 1rem 3rem', borderRadius: '1.25rem', border: '1.5px solid #f1f5f9', background: '#f8fafc', fontSize: '1rem', outline: 'none' }} />
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Konfirmasi Password</label>
                            <div style={{ position: 'relative' }}>
                                <i className="bi bi-shield-check" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
                                <input type="password" name="password_confirmation" value={formData.password_confirmation} onChange={handleChange} placeholder="••••••••" required autoComplete="new-password" style={{ width: '100%', padding: '1rem 1.25rem 1rem 3rem', borderRadius: '1.25rem', border: '1.5px solid #f1f5f9', background: '#f8fafc', fontSize: '1rem', outline: 'none' }} />
                            </div>
                        </div>
                        <button type="submit" disabled={loading} style={{ width: '100%', height: '60px', borderRadius: '1.25rem', background: '#2563eb', color: 'white', border: 'none', fontWeight: 900, fontSize: '1.1rem', marginTop: '1rem', cursor: 'pointer' }}>
                            {loading ? 'Mengubah...' : 'Ubah Password'}
                        </button>
                    </form>
                </>
            );
        }
    };

    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            background: '#f8fafc',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Decorative Circles */}
            <div style={{ position: 'absolute', top: '-10%', left: '-5%', width: '40%', height: '40%', background: 'rgba(37, 99, 235, 0.03)', borderRadius: '50%', filter: 'blur(80px)' }}></div>
            <div style={{ position: 'absolute', bottom: '-10%', right: '-5%', width: '30%', height: '30%', background: 'rgba(37, 99, 235, 0.05)', borderRadius: '50%', filter: 'blur(80px)' }}></div>

            {/* Left Side - Brand */}
            <div style={{ flex: 1, background: '#0f172a', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '5rem', color: 'white', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '0', left: '0', right: '0', bottom: '0', opacity: 0.1, background: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
                <Link to="/" style={{ position: 'absolute', top: '3rem', left: '3rem', color: 'white', textDecoration: 'none', fontSize: '1.5rem', fontWeight: 950, letterSpacing: '-0.05em' }}>Fashion<span style={{ color: '#2563eb' }}>Lab</span></Link>
                <div style={{ position: 'relative', zIndex: 2 }}>
                    <h2 style={{ fontSize: '3.5rem', fontWeight: 950, lineHeight: 1.1, marginBottom: '2rem', letterSpacing: '-0.04em' }}>Bergabunglah dengan <br/><span style={{ color: '#3b82f6' }}>Revolusi Fashion</span> <br/>Masa Kini.</h2>
                    <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.6)', maxWidth: '450px', lineHeight: 1.6 }}>Dapatkan akses eksklusif ke koleksi terbaru, penawaran terbatas, dan pengalaman belanja yang tak terlupakan.</p>
                </div>
            </div>

            {/* Right Side - Form */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'white' }}>
                <div style={{ width: '100%', maxWidth: '450px' }}>
                    <div style={{ marginBottom: '3rem' }}>
                        <button onClick={() => { if(mode==='forgot') setMode('login'); else navigate('/'); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 700, marginBottom: '2rem', background: 'none', border: 'none', cursor: 'pointer' }}>
                            <i className="bi bi-arrow-left"></i> {mode === 'forgot' ? 'Kembali ke Login' : 'Kembali ke Beranda'}
                        </button>
                        
                        {mode === 'forgot' ? renderForgotFlow() : (
                            <>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: 950, letterSpacing: '-0.04em', color: '#0f172a', marginBottom: '0.75rem' }}>
                                    {mode === 'login' ? 'Selamat Datang Kembali' : 'Mulai Perjalananmu'}
                                </h1>
                                <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: 500 }}>
                                    {mode === 'login' ? 'Masuk untuk melanjutkan belanja Anda.' : 'Buat akun gratis untuk mulai berbelanja.'}
                                </p>
                            </>
                        )}
                    </div>

                    {(error || success) && (
                        <div style={{ padding: '1rem 1.25rem', background: error ? '#fff1f2' : '#f0fdf4', color: error ? '#e11d48' : '#16a34a', borderRadius: '1rem', marginBottom: '2rem', fontSize: '0.875rem', fontWeight: 700, border: `1px solid ${error ? '#ffe4e6' : '#dcfce7'}`, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <i className={`bi ${error ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'}`} style={{ fontSize: '1.1rem' }}></i> {error || success}
                        </div>
                    )}

                    {mode !== 'forgot' && (
                        <form onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {mode === 'register' && (
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Nama Lengkap</label>
                                    <div style={{ position: 'relative' }}>
                                        <i className="bi bi-person" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
                                        <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Andi Pratama" required autoComplete="name" style={{ width: '100%', padding: '1rem 1.25rem 1rem 3rem', borderRadius: '1.25rem', border: '1.5px solid #f1f5f9', background: '#f8fafc', fontSize: '1rem', outline: 'none' }} />
                                    </div>
                                </div>
                            )}
                            <div>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Email</label>
                                <div style={{ position: 'relative' }}>
                                    <i className="bi bi-envelope" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
                                    <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="andi@example.com" required autoComplete="email" style={{ width: '100%', padding: '1rem 1.25rem 1rem 3rem', borderRadius: '1.25rem', border: '1.5px solid #f1f5f9', background: '#f8fafc', fontSize: '1rem', outline: 'none' }} />
                                </div>
                            </div>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Password</label>
                                    {mode === 'login' && <button type="button" onClick={() => setMode('forgot')} style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>Lupa Password?</button>}
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <i className="bi bi-lock" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
                                    <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" required autoComplete={mode === 'login' ? "current-password" : "new-password"} style={{ width: '100%', padding: '1rem 1.25rem 1rem 3rem', borderRadius: '1.25rem', border: '1.5px solid #f1f5f9', background: '#f8fafc', fontSize: '1rem', outline: 'none' }} />
                                </div>
                            </div>
                            {mode === 'register' && (
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Konfirmasi Password</label>
                                    <div style={{ position: 'relative' }}>
                                        <i className="bi bi-shield-check" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
                                        <input type="password" name="password_confirmation" value={formData.password_confirmation} onChange={handleChange} placeholder="••••••••" required autoComplete="new-password" style={{ width: '100%', padding: '1rem 1.25rem 1rem 3rem', borderRadius: '1.25rem', border: '1.5px solid #f1f5f9', background: '#f8fafc', fontSize: '1rem', outline: 'none' }} />
                                    </div>
                                </div>
                            )}
                            <button type="submit" disabled={loading} style={{ width: '100%', height: '60px', borderRadius: '1.25rem', background: '#000', color: 'white', border: 'none', fontWeight: 900, fontSize: '1.1rem', marginTop: '1rem', cursor: 'pointer' }}>
                                {loading ? 'Memproses...' : (mode === 'login' ? 'Masuk' : 'Daftar Sekarang')}
                            </button>
                        </form>
                    )}

                    <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                        <p style={{ color: '#64748b', fontSize: '0.95rem', fontWeight: 600 }}>
                            {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}
                            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 900, marginLeft: '0.6rem', cursor: 'pointer', fontSize: '0.95rem' }}>
                                {mode === 'login' ? 'Daftar Disini' : 'Login Disini'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
