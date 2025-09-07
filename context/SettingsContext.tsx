import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';
import { ClientType } from '../types';

export interface DocumentSettings {
  prefix: string;
  counter: number;
}

export interface Settings {
  companyName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  taxId: string;
  companyLogoUrl: string;
  documentAccentColor: string;
  invoiceFooterText: string;
  deliveryNoteFooterText: string;
  bankDetails: string;
  paymentMethods: string[];
  order: DocumentSettings;
  deliveryNote: DocumentSettings;
  invoice: DocumentSettings;
  creditNote: DocumentSettings;
  maxDiscountsByCategory: { [key in ClientType]?: number };
}

const defaultSettings: Settings = {
  companyName: 'Domaine Spiruline',
  address: 'Route de la Plage, Km 5',
  city: 'Essaouira',
  postalCode: '44000',
  country: 'Maroc',
  phone: '+212 6 00 00 00 00',
  email: 'contact@domainespiruline.com',
  taxId: 'ICE000123456',
  companyLogoUrl: 'https://domainespiruline.com/wp-content/uploads/2019/04/domaine-spiruline-logo-voosher-010909-300x133.png',
  documentAccentColor: '#a3c139',
  invoiceFooterText: "Merci pour votre confiance. Paiement à 30 jours.",
  deliveryNoteFooterText: "Veuillez vérifier la marchandise à la réception. Aucune réclamation ne sera acceptée après le départ de notre livreur.",
  bankDetails: "Banque: Attijariwafa Bank\nRIB: 123 456 7890 1234 5678 9012 34\nSWIFT: BCMAMAMC",
  paymentMethods: ['Virement', 'Chèque', 'Espèces'],
  order: { prefix: 'CMD-', counter: 1001 },
  deliveryNote: { prefix: 'BL-', counter: 101 },
  invoice: { prefix: 'FAC-', counter: 51 },
  creditNote: { prefix: 'AVR-', counter: 11 },
  maxDiscountsByCategory: {
    'Pharmacie': 15,
    'Parapharmacie': 20
  },
};


interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchSettings = async () => {
        const { data, error } = await supabase.from('settings').select('settings_data').eq('id', 1).single();
        if (data && data.settings_data) {
            setSettings({ ...defaultSettings, ...(data.settings_data as object) });
        } else if (error && error.code === 'PGRST116') {
            await supabase.from('settings').insert({ id: 1, settings_data: defaultSettings as any });
        }
    };
    
    if (currentUser) {
      fetchSettings();
    } else {
        setSettings(defaultSettings);
    }
  }, [currentUser]);

  const updateSettings = async (newSettings: Partial<Settings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    const { error } = await supabase
        .from('settings')
        .update({ settings_data: updatedSettings as any })
        .eq('id', 1);

    if (error) {
        showNotification("Erreur lors de l'enregistrement des paramètres.", "error");
    } else {
        setSettings(updatedSettings);
        showNotification("Paramètres enregistrés avec succès.", "success");
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};