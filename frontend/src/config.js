const CONFIG = {
    API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
    STORAGE_BASE_URL: import.meta.env.VITE_STORAGE_BASE_URL || 'http://localhost:8000/storage',
    CURRENCY: 'IDR',
    CURRENCY_LOCALE: 'id-ID',
    DEFAULT_RATING: 4.8,
};

export default CONFIG;
