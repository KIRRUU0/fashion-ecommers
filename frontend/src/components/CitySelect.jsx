import { useState, useEffect, useRef } from 'react';
import { indonesianCities } from '../data/cities';

const CitySelect = ({ value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef(null);

    const filteredCities = indonesianCities.filter(city => 
        city.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div ref={dropdownRef} style={{ position: 'relative' }}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                style={{ 
                    padding: '1rem 1.5rem', 
                    borderRadius: '1rem', 
                    border: '1px solid #e2e8f0', 
                    fontSize: '1rem', 
                    background: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}
            >
                <span style={{ color: value ? '#0f172a' : '#94a3b8' }}>
                    {value || 'Pilih Kota'}
                </span>
                <i className={`bi bi-chevron-${isOpen ? 'up' : 'down'}`} style={{ fontSize: '0.8rem', color: '#64748b' }}></i>
            </div>

            {isOpen && (
                <div style={{ 
                    position: 'absolute', 
                    top: '110%', 
                    left: 0, 
                    right: 0, 
                    background: 'white', 
                    borderRadius: '1.25rem', 
                    boxShadow: '0 20px 40px rgba(0,0,0,0.1)', 
                    zIndex: 100, 
                    overflow: 'hidden',
                    border: '1px solid #f1f5f9'
                }}>
                    <div style={{ padding: '0.75rem', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ position: 'relative' }}>
                            <i className="bi bi-search" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '0.8rem' }}></i>
                            <input 
                                type="text" 
                                placeholder="Cari kota..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                                style={{ 
                                    width: '100%', 
                                    padding: '0.6rem 1rem 0.6rem 2.5rem', 
                                    borderRadius: '0.75rem', 
                                    border: '1px solid #e2e8f0', 
                                    fontSize: '0.9rem',
                                    outline: 'none',
                                    background: '#f8fafc'
                                }}
                            />
                        </div>
                    </div>
                    <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                        {filteredCities.length > 0 ? (
                            filteredCities.map((city, idx) => (
                                <div 
                                    key={idx} 
                                    onClick={() => {
                                        onChange(city);
                                        setIsOpen(false);
                                        setSearchTerm('');
                                    }}
                                    style={{ 
                                        padding: '0.85rem 1.5rem', 
                                        fontSize: '0.95rem', 
                                        cursor: 'pointer', 
                                        transition: 'background 0.2s',
                                        background: value === city ? '#f1f6ff' : 'transparent',
                                        color: value === city ? '#2563eb' : '#0f172a',
                                        fontWeight: value === city ? 800 : 500
                                    }}
                                    onMouseEnter={(e) => {
                                        if (value !== city) e.target.style.background = '#f8fafc';
                                    }}
                                    onMouseLeave={(e) => {
                                        if (value !== city) e.target.style.background = 'transparent';
                                    }}
                                >
                                    {city}
                                </div>
                            ))
                        ) : (
                            <div style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                                Kota tidak ditemukan
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CitySelect;
