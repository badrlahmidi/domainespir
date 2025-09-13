import React, { useState, useEffect } from 'react';
import type { Client, ClientType } from '../../types';
import { NewClient } from '../../context/ClientContext';

interface ClientFormProps {
  onSubmit: (client: NewClient | Client) => void;
  initialData?: Client;
  isSubmitting?: boolean;
}

const clientTypes: ClientType[] = ['Pharmacie', 'Parapharmacie', 'Grossiste Pharmacie', 'Grossiste Parapharmacie'];

const ClientForm: React.FC<ClientFormProps> = ({ onSubmit, initialData, isSubmitting }) => {
  const [client, setClient] = useState<NewClient | Client>(
    initialData || {
      name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      type: 'Pharmacie',
    }
  );

  useEffect(() => {
    if (initialData) {
      setClient(initialData);
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setClient(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(client);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nom du Client</label>
          <input type="text" name="name" id="name" value={client.name} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
        </div>
        <div>
          <label htmlFor="contactPerson" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Contact Principal</label>
          <input type="text" name="contactPerson" id="contactPerson" value={client.contactPerson || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
          <input type="email" name="email" id="email" value={client.email || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Téléphone</label>
          <input type="tel" name="phone" id="phone" value={client.phone} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
        </div>
        <div className="md:col-span-2">
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Adresse</label>
            <input type="text" name="address" id="address" value={client.address} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
        </div>
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Ville</label>
          <input type="text" name="city" id="city" value={client.city} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
        </div>
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type de client</label>
          <select name="type" id="type" value={client.type} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
            {clientTypes.map(type => (<option key={type} value={type}>{type}</option>))}
          </select>
        </div>
        
        <div className="md:col-span-2 border-t pt-6">
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">Contacts Détaillés</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="manager_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nom du Gérant</label>
                    <input type="text" name="manager_name" id="manager_name" value={client.manager_name || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
                <div>
                    <label htmlFor="manager_phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Téléphone du Gérant</label>
                    <input type="tel" name="manager_phone" id="manager_phone" value={client.manager_phone || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
                 <div>
                    <label htmlFor="buyer_1_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nom Acheteur 1</label>
                    <input type="text" name="buyer_1_name" id="buyer_1_name" value={client.buyer_1_name || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
                <div>
                    <label htmlFor="buyer_1_phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Téléphone Acheteur 1</label>
                    <input type="tel" name="buyer_1_phone" id="buyer_1_phone" value={client.buyer_1_phone || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
                 <div>
                    <label htmlFor="buyer_2_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nom Acheteur 2</label>
                    <input type="text" name="buyer_2_name" id="buyer_2_name" value={client.buyer_2_name || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
                <div>
                    <label htmlFor="buyer_2_phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Téléphone Acheteur 2</label>
                    <input type="tel" name="buyer_2_phone" id="buyer_2_phone" value={client.buyer_2_phone || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
            </div>
        </div>

         <div className="md:col-span-2">
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
          <textarea name="notes" id="notes" value={client.notes || ''} onChange={handleChange} rows={4} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" placeholder="Autres informations spécifiques..." />
        </div>
      </div>
      <div className="flex justify-end pt-4">
        <button type="submit" disabled={isSubmitting} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition duration-300 ease-in-out disabled:bg-gray-400">
          {isSubmitting ? 'Enregistrement...' : (initialData ? 'Mettre à jour' : 'Ajouter le Client')}
        </button>
      </div>
    </form>
  );
};

export default ClientForm;