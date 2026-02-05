import React, { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';
import type { Client } from '@/types';

interface DocumentInfo {
  label: string;
  value: string;
  link?: string;
}

interface TotalLine {
  label: string;
  value: string;
  className?: string;
  isBold?: boolean;
  isTotal?: boolean;
}

interface DocumentWrapperProps {
  title: string;
  client: Client;
  documentInfo: DocumentInfo[];
  totals: TotalLine[];
  footerText?: string;
  bankDetails?: string;
  signatureSection?: boolean;
  children: ReactNode;
}

const DocumentWrapper: React.FC<DocumentWrapperProps> = ({
  title,
  client,
  documentInfo,
  totals,
  footerText,
  bankDetails,
  signatureSection = false,
  children,
}) => {
  const { settings } = useSettings();
  const accentColor = settings.documentAccentColor;

  return (
    <div className="print-preview-container">
      <div className="a4-page" id="printable-document">
        <header
          className="flex justify-between items-start pb-8 border-b-2"
          style={{ borderColor: accentColor }}
        >
          <div className="w-1/2">
            {settings.companyLogoUrl && (
              <img
                src={settings.companyLogoUrl}
                alt="Company Logo"
                className="h-20 max-w-full object-contain"
              />
            )}
          </div>
          <div className="w-1/2 text-right">
            <h1
              className="text-4xl font-bold uppercase"
              style={{ color: accentColor }}
            >
              {title}
            </h1>
            {documentInfo.map(info => (
              <div key={info.label} className="mt-1">
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {info.label}:{' '}
                </span>
                {info.link ? (
                  <Link
                    to={info.link}
                    className="text-blue-500 hover:underline"
                  >
                    {info.value}
                  </Link>
                ) : (
                  <span className="text-gray-600 dark:text-gray-300">
                    {info.value}
                  </span>
                )}
              </div>
            ))}
          </div>
        </header>

        <section className="my-8">
          <div className="w-1/2">
            <h3
              className="text-sm font-semibold uppercase text-gray-500"
              style={{ color: accentColor }}
            >
              Client
            </h3>
            <p className="font-bold text-lg text-gray-800 dark:text-white">
              {client.pvName}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Ville: {client.city}
            </p>
          </div>
        </section>

        <section className="my-8">{children}</section>

        <section className="my-8 flex justify-end">
          <div className="w-full max-w-sm">
            <div className="space-y-2">
              {totals.map(line => (
                <div
                  key={line.label}
                  className={`flex justify-between ${line.isBold ? 'font-bold' : ''} ${line.isTotal ? `border-t-2 pt-2 ${line.className || ''}` : ''}`}
                  style={line.isTotal ? { borderColor: accentColor } : {}}
                >
                  <span className="text-gray-700 dark:text-gray-300">
                    {line.label}
                  </span>
                  <span
                    className={`text-gray-800 dark:text-white ${!line.isTotal ? line.className || '' : ''}`}
                  >
                    {line.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {footerText && (
          <p className="text-sm text-gray-600 my-4">{footerText}</p>
        )}

        {signatureSection && (
          <section className="my-16 pt-16 flex justify-end text-center">
            <div>
              <p className="border-t border-gray-400 pt-2 px-8">
                {settings.deliveryNoteFooterText}
              </p>
            </div>
          </section>
        )}

        <footer className="mt-auto pt-8 text-xs text-center text-gray-500 border-t">
          <p className="font-semibold">{settings.companyName}</p>
          <p>{`${settings.address}, ${settings.city}, ${settings.country}`}</p>
          <p>
            Tél: {settings.phone} - Site Web: {settings.website} - Email:{' '}
            {settings.email}
          </p>
          <p>
            RC: {settings.rc} - Patente: {settings.patente} - IF:{' '}
            {settings.taxId} - CNSS: {settings.cnss}
          </p>
        </footer>
      </div>
    </div>
  );
};
export default DocumentWrapper;
