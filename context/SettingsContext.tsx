import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import { useNotification } from './NotificationContext';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';
import { ClientType } from '@/types';

export interface DocumentSettings {
  prefix: string;
  counter: number;
}

export interface DiscountTier {
  quantity: number;
  discount: number;
}

export interface Settings {
  companyName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  taxId: string; // IF
  rc: string;
  patente: string;
  cnss: string;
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
  maxDiscountsByCategory: { [key in ClientType]?: DiscountTier[] };
  // Additional settings
  currency?: string;
  defaultTaxRate?: number;
}

const defaultSettings: Settings = {
  companyName: 'Nutrilair SARL',
  address: 'Appt n°6, RDC, Groupe 64, Hay Annajah, Tamesna',
  city: 'Témara',
  postalCode: '',
  country: 'Maroc',
  phone: '+212 (0)5 37 619 719',
  email: 'contact@nutrilair.com',
  website: 'www.nutrilair.com',
  rc: '77231',
  patente: '26220110',
  taxId: '3378718',
  cnss: '8129753',
  companyLogoUrl: 'https://i.ibb.co/HDDng9BV/logo-nutrilair.png',
  documentAccentColor: '#a3c139',
  invoiceFooterText: 'Arrêtée la présente facture à la somme de :',
  deliveryNoteFooterText: 'Cachet et Signature',
  bankDetails:
    'Banque: Attijariwafa Bank\nRIB: 123 456 7890 1234 5678 9012 34\nSWIFT: BCMAMAMC',
  paymentMethods: ['Virement', 'Chèque', 'Espèces'],
  order: { prefix: 'CMD-', counter: 1001 },
  deliveryNote: { prefix: 'BL-', counter: 101 },
  invoice: { prefix: 'FAC-', counter: 51 },
  creditNote: { prefix: 'AVR-', counter: 11 },
  maxDiscountsByCategory: {
    Pharmacie: [
      { quantity: 10, discount: 10 },
      { quantity: 50, discount: 15 },
      { quantity: 9999, discount: 20 },
    ],
  },
};

interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const { showNotification } = useNotification();
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from('settings')
        .select('settings_data')
        .eq('id', 1)
        .single();
      if (data && data.settings_data) {
        setSettings({ ...defaultSettings, ...(data.settings_data as object) });
      } else if (error && error.code === 'PGRST116') {
        await supabase
          .from('settings')
          .insert({
            id: 1,
            settings_data: defaultSettings as unknown as Record<
              string,
              unknown
            >,
          });
      }
    };

    if (currentUser) {
      fetchSettings();
    } else {
      setSettings(defaultSettings);
    }
  }, [currentUser]);

  const updateSettings = useCallback(
    async (newSettings: Partial<Settings>) => {
      const updatedSettings = { ...settings, ...newSettings };
      const { error } = await supabase
        .from('settings')
        .update({ settings_data: updatedSettings as Record<string, unknown> })
        .eq('id', 1);

      if (error) {
        showNotification(
          "Erreur lors de l'enregistrement des paramètres.",
          'error'
        );
      } else {
        setSettings(updatedSettings);
        showNotification('Paramètres enregistrés avec succès.', 'success');
      }
    },
    [settings, showNotification]
  );

  // ✅ Memoized provider value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      settings,
      updateSettings,
    }),
    [settings, updateSettings]
  );

  return (
    <SettingsContext.Provider value={value}>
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
