import React, { useState } from 'react';
import axiosInstance from '../../services/api';

const CheckoutForm = ({ cartItems }) => {
    const [shippingRates, setShippingRates] = useState([]);
    const [selectedCourier, setSelectedCourier] = useState(null);
    const [areaId, setAreaId] = useState(''); // Biteship Area ID

    const handleCheckRates = async () => {
        try {
            const response = await axiosInstance.post('/checkout/rates', {
                destination_area_id: areaId,
                items: cartItems.map(item => ({
                    name: item.name,
                    weight: item.weight_grams,
                    quantity: item.quantity
                }))
            });
            setShippingRates(response.data.pricing);
        } catch (error) {
            alert("Gagal mengambil ongkir: " + error.message);
        }
    };

    return (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold mb-6">Informasi Pengiriman</h2>
            
            <div className="space-y-4 mb-8">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Pilih Lokasi (Area ID)</label>
                    <input 
                        type="text" 
                        value={areaId}
                        onChange={(e) => setAreaId(e.target.value)}
                        placeholder="Contoh: IDNP6CL3 (Kemang)"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                </div>
                
                <button 
                    onClick={handleCheckRates}
                    className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all"
                >
                    Cek Ongkos Kirim
                </button>
            </div>

            {shippingRates.length > 0 && (
                <div className="space-y-3">
                    <h3 className="font-bold text-gray-900">Pilih Kurir</h3>
                    {shippingRates.map((rate, index) => (
                        <div 
                            key={index}
                            onClick={() => setSelectedCourier(rate)}
                            className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                                selectedCourier?.courier_code === rate.courier_code 
                                ? 'border-indigo-600 bg-indigo-50' 
                                : 'border-gray-100 hover:border-indigo-200'
                            }`}
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="font-bold uppercase">{rate.courier_name} - {rate.service_type}</p>
                                    <p className="text-xs text-gray-500">Estimasi: {rate.duration}</p>
                                </div>
                                <p className="font-bold text-indigo-600">IDR {rate.price.toLocaleString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CheckoutForm;
