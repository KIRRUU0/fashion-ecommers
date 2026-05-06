import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
    return (
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100">
            <div className="relative aspect-[3/4]">
                <img 
                    src={product.image_url || 'https://via.placeholder.com/400x533'} 
                    alt={product.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-xs font-bold uppercase tracking-wider rounded-full text-gray-900 shadow-sm">
                        {product.category?.name}
                    </span>
                </div>
            </div>
            
            <div className="p-5">
                <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">
                    {product.name}
                </h3>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                    {product.description}
                </p>
                
                <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-indigo-600">
                        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(product.variants[0]?.price || 0)}
                    </span>
                    <Link 
                        to={`/products/${product.slug}`}
                        className="p-2 bg-gray-900 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
