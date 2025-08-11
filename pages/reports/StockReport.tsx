import React, { useMemo } from 'react';
import { useProducts } from '../../context/ProductContext';
import { ArchiveBoxIcon } from '../../components/icons/Icons';

const StockReport: React.FC = () => {
    const { products } = useProducts();

    const lowStockProducts = useMemo(() => {
        return products.filter(p => p.stockThreshold && (p.stock - p.reservedStock) <= p.stockThreshold);
    }, [products]);

    const totalStockValue = useMemo(() => {
        return products.reduce((sum, p) => sum + (p.stock * p.price), 0);
    }, [products]);
    
    const getStockStatusClass = (product: any) => {
        const availableStock = product.stock - product.reservedStock;
        if (availableStock <= 0) return 'bg-red-100 text-red-800';
        if (product.stockThreshold && availableStock <= product.stockThreshold) return 'bg-yellow-100 text-yellow-800';
        return 'bg-lime-100 text-lime-800';
    };

    return (
        <div className="container mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Rapport de Stock</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="p-6 bg-blue-500 text-white rounded-lg shadow-lg">
                    <h2 className="text-xl font-semibold">Valeur Totale du Stock</h2>
                    <p className="text-4xl font-bold mt-2">{totalStockValue.toFixed(2)} MAD</p>
                </div>
                <div className="p-6 bg-yellow-500 text-white rounded-lg shadow-lg">
                    <h2 className="text-xl font-semibold">Articles en Alerte de Stock Bas</h2>
                    <p className="text-4xl font-bold mt-2">{lowStockProducts.length}</p>
                </div>
            </div>
            
             {lowStockProducts.length > 0 && (
                 <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="text-xl font-semibold text-yellow-600 dark:text-yellow-400 mb-4 flex items-center gap-2">
                        <ArchiveBoxIcon className="h-6 w-6"/>
                        Alerte de Stock Bas
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-4 py-2 text-left">Produit</th>
                                    <th className="px-4 py-2 text-center">Stock Actuel</th>
                                    <th className="px-4 py-2 text-center">Stock Dispo.</th>
                                    <th className="px-4 py-2 text-center">Seuil d'Alerte</th>
                                </tr>
                            </thead>
                            <tbody>
                                {lowStockProducts.map(p => (
                                    <tr key={p.id} className="border-b dark:border-gray-700">
                                        <td className="px-4 py-2 font-medium">{p.name}</td>
                                        <td className="px-4 py-2 text-center font-bold">{p.stock}</td>
                                        <td className="px-4 py-2 text-center font-bold text-yellow-700">{p.stock - p.reservedStock}</td>
                                        <td className="px-4 py-2 text-center">{p.stockThreshold}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}


            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <h2 className="text-xl font-semibold p-6">Inventaire Complet</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-3">Produit</th>
                                <th className="px-6 py-3">Catégorie</th>
                                <th className="px-6 py-3">Stock Total</th>
                                <th className="px-6 py-3">Stock Réservé</th>
                                <th className="px-6 py-3">Stock Disponible</th>
                                <th className="px-6 py-3">Valeur (MAD)</th>
                                <th className="px-6 py-3">Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{product.name}</td>
                                    <td className="px-6 py-4">{product.category}</td>
                                    <td className="px-6 py-4 font-bold">{product.stock}</td>
                                    <td className="px-6 py-4 text-blue-600">{product.reservedStock}</td>
                                    <td className="px-6 py-4 font-semibold text-lime-700">{product.stock - product.reservedStock}</td>
                                    <td className="px-6 py-4">{(product.stock * product.price).toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStockStatusClass(product)}`}>
                                            {(product.stock - product.reservedStock) <= 0 ? 'Rupture' : (product.stockThreshold && (product.stock - product.reservedStock) <= product.stockThreshold) ? 'Bas' : 'En stock'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default StockReport;