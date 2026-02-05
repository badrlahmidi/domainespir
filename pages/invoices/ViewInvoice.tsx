import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInvoices } from '../../context/InvoiceContext';
import { useOrders } from '../../context/OrderContext';
import { useCreditNotes } from '../../context/CreditNoteContext';
import { usePaymentSchedule } from '../../context/PaymentScheduleContext';
import type { Payment, CartItem } from '@/types';
import { PrinterIcon, TrashIcon } from '../../components/icons/Icons';
import { useSettings } from '../../context/SettingsContext';
import DocumentWrapper from '../../components/document/DocumentWrapper';
import Breadcrumbs from '../../components/Breadcrumbs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ConfirmationModal from '../../components/ConfirmationModal';
import PaymentScheduleManager from '../../components/PaymentScheduleManager';

const ViewInvoice: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getInvoiceById } = useInvoices();
  const { getOrderById } = useOrders();
  const { creditNotes } = useCreditNotes();
  const { settings } = useSettings();
  const { schedules } = usePaymentSchedule();

  const invoice = getInvoiceById(id!);

  // Calcul du total payé basé sur les schedules "Encaissé"
  const totalPaidFromSchedules = useMemo(() => {
    if (!invoice) return 0;
    return schedules
      .filter(s => s.invoiceId === invoice.id && s.status === 'Encaissé')
      .reduce((sum, s) => sum + s.amount, 0);
  }, [invoice, schedules]);

  const invoiceItems = useMemo(() => {
    if (!invoice) return [];

    const itemMap = new Map<string, CartItem>();
    invoice.orderIds.forEach(orderId => {
      const order = getOrderById(String(orderId));
      order?.items.forEach(item => {
        const itemKey = String(item.id);
        const existing = itemMap.get(itemKey);
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          itemMap.set(itemKey, { ...item });
        }
      });
    });

    const relatedCreditNotes = creditNotes.filter(cn =>
      invoice.orderIds.map(String).includes(String(cn.orderId))
    );

    relatedCreditNotes.forEach(cn => {
      cn.items.forEach(returnedItem => {
        const itemKey = String(returnedItem.id);
        if (itemMap.has(itemKey)) {
          const invoiceItem = itemMap.get(itemKey)!;
          invoiceItem.quantity -= returnedItem.quantity;
        }
      });
    });

    return Array.from(itemMap.values()).filter(item => item.quantity > 0);
  }, [invoice, getOrderById, creditNotes]);

  const generatePdf = () => {
    if (!invoice) return;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.addImage(settings.companyLogoUrl, 'PNG', 14, 15, 50, 20);

    doc.setFontSize(22);
    doc.setTextColor(settings.documentAccentColor);
    doc.text('FACTURE', pageWidth - 14, 22, { align: 'right' });
    doc.setFontSize(10);
    doc.setTextColor(40);
    doc.text(`Fact n°: ${invoice.id}`, pageWidth - 14, 30, { align: 'right' });
    doc.text(`Réf. BL: ${invoice.deliveryNoteId || '-'}`, pageWidth - 14, 35, {
      align: 'right',
    });
    doc.text(`Réf. BC: ${invoice.orderIds.join(', ')}`, pageWidth - 14, 40, {
      align: 'right',
    });
    doc.text(`Date: ${invoice.date}`, pageWidth - 14, 45, { align: 'right' });

    doc.setFontSize(10);
    doc.setTextColor(settings.documentAccentColor);
    doc.text('CLIENT', 14, 50);
    doc.setTextColor(40);
    doc.setFontSize(12).setFont(undefined, 'bold');
    doc.text(invoice.client.pvName, 14, 56);
    doc.setFontSize(10).setFont(undefined, 'normal');
    doc.text(`ICE: -`, 14, 61);
    doc.text(`Ville: ${invoice.client.city}`, 14, 66);

    const tableColumn = [
      'Référence',
      'Désignation',
      'Qté',
      'PU (HT)',
      'Montant (HT)',
    ];
    const tableRows = invoiceItems.map(item => [
      item.id,
      item.name,
      item.quantity,
      item.price.toFixed(2),
      (item.price * item.quantity * (1 - item.discount / 100)).toFixed(2),
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 75,
      headStyles: { fillColor: settings.documentAccentColor },
    });

    const finalY = (doc as any).lastAutoTable.finalY;
    const subtotalHTBeforeDiscount = invoiceItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
    const totalDiscountAmount = subtotalHTBeforeDiscount - invoice.subtotal;

    doc.setFontSize(10);
    doc.text(`Total HT:`, 150, finalY + 10, { align: 'right' });
    doc.text(
      `${subtotalHTBeforeDiscount.toFixed(2)} MAD`,
      pageWidth - 14,
      finalY + 10,
      { align: 'right' }
    );

    if (totalDiscountAmount > 0) {
      doc.text(`Remise:`, 150, finalY + 15, { align: 'right' });
      doc.text(
        `- ${totalDiscountAmount.toFixed(2)} MAD`,
        pageWidth - 14,
        finalY + 15,
        { align: 'right' }
      );
    }

    doc.setFont(undefined, 'bold');
    doc.text(`Net Commercial:`, 150, finalY + 20, { align: 'right' });
    doc.text(
      `${invoice.subtotal.toFixed(2)} MAD`,
      pageWidth - 14,
      finalY + 20,
      { align: 'right' }
    );

    doc.setFont(undefined, 'normal');
    doc.text(`TVA (20%):`, 150, finalY + 25, { align: 'right' });
    doc.text(
      `${invoice.taxTotal.toFixed(2)} MAD`,
      pageWidth - 14,
      finalY + 25,
      { align: 'right' }
    );

    doc.setFont(undefined, 'bold');
    doc.text(`Total Net à payer:`, 150, finalY + 30, { align: 'right' });
    doc.text(`${invoice.total.toFixed(2)} MAD`, pageWidth - 14, finalY + 30, {
      align: 'right',
    });

    doc.setFontSize(10).setFont(undefined, 'normal');
    doc.text(settings.invoiceFooterText, 14, finalY + 40);

    const footerY = pageHeight - 20;
    doc.setFontSize(8).setTextColor(100);
    const footerLine1 = `${settings.companyName} - ${settings.address}, ${settings.city}, ${settings.country}`;
    const footerLine2 = `Tél: ${settings.phone} - Site Web: ${settings.website} - Email: ${settings.email}`;
    const footerLine3 = `RC: ${settings.rc} - Patente: ${settings.patente} - IF: ${settings.taxId} - CNSS: ${settings.cnss}`;
    doc.line(14, footerY - 2, pageWidth - 14, footerY - 2);
    doc.text(footerLine1, pageWidth / 2, footerY, { align: 'center' });
    doc.text(footerLine2, pageWidth / 2, footerY + 5, { align: 'center' });
    doc.text(footerLine3, pageWidth / 2, footerY + 10, { align: 'center' });

    doc.output('dataurlnewwindow');
  };

  if (!invoice) {
    return <div className="text-center p-10">Facture non trouvée.</div>;
  }

  // Calcul correct du solde restant
  const balance = Math.max(0, invoice.total - totalPaidFromSchedules);

  const subtotalHTBeforeDiscount = invoiceItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const totalDiscountAmount = subtotalHTBeforeDiscount - invoice.subtotal;

  const documentInfo = [
    { label: 'Fact n°', value: String(invoice.id) },
    { label: 'Réf. BL', value: String(invoice.deliveryNoteId || '-') },
    { label: 'Réf. BC', value: invoice.orderIds.map(String).join(', ') },
    { label: 'Date', value: invoice.date },
  ];

  const totals = [
    { label: 'Total HT', value: subtotalHTBeforeDiscount.toFixed(2) + ' MAD' },
    ...(totalDiscountAmount > 0
      ? [
          {
            label: 'Remise',
            value: `- ${totalDiscountAmount.toFixed(2)} MAD`,
            className: 'text-red-500',
          },
        ]
      : []),
    {
      label: 'Net Commercial',
      value: invoice.subtotal.toFixed(2) + ' MAD',
      isBold: true,
    },
    { label: 'TVA (20%)', value: invoice.taxTotal.toFixed(2) + ' MAD' },
    {
      label: 'Total Net à payer',
      value: `${invoice.total.toFixed(2)} MAD`,
      isBold: true,
      isTotal: true,
      className: 'text-lg',
    },
    ...(totalPaidFromSchedules > 0
      ? [
          {
            label: 'Total Payé',
            value: `- ${totalPaidFromSchedules.toFixed(2)} MAD`,
            className: 'text-lime-600',
          },
        ]
      : []),
    ...(balance > 0
      ? [
          {
            label: 'Solde Dû',
            value: `${balance.toFixed(2)} MAD`,
            isBold: true,
            className: 'text-red-600',
          },
        ]
      : []),
  ];

  return (
    <>
      <div className="container mx-auto space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Factures', path: '/factures/liste' },
            { label: `Facture ${invoice.id}` },
          ]}
          className="mb-4 print:hidden"
        />
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              Facture
            </h1>
            <p className="text-lg text-orange-600 dark:text-orange-400 font-semibold">
              {invoice.id}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={generatePdf}
              className="flex items-center gap-2 bg-lime-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-lime-700"
            >
              <PrinterIcon className="h-5 w-5" /> Imprimer / Aperçu
            </button>
            <button
              onClick={() => navigate('/factures/liste')}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300"
            >
              Retour
            </button>
          </div>
        </div>

        <DocumentWrapper
          title="FACTURE"
          documentInfo={documentInfo}
          client={invoice.client as any}
          totals={totals}
          footerText={settings.invoiceFooterText}
          bankDetails={settings.bankDetails}
        >
          <table className="w-full text-sm text-left text-gray-500">
            <thead
              style={{ backgroundColor: settings.documentAccentColor }}
              className="text-xs text-white uppercase"
            >
              <tr>
                <th scope="col" className="px-6 py-3 rounded-tl-lg">
                  Référence
                </th>
                <th scope="col" className="px-6 py-3">
                  Désignation
                </th>
                <th scope="col" className="px-6 py-3 text-center">
                  Qté
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  PU (HT)
                </th>
                <th scope="col" className="px-6 py-3 text-right rounded-tr-lg">
                  Montant (HT)
                </th>
              </tr>
            </thead>
            <tbody>
              {invoiceItems.map(item => (
                <tr
                  key={item.id}
                  className="bg-white border-b hover:bg-gray-50"
                >
                  <td className="px-6 py-4">{item.id}</td>
                  <th
                    scope="row"
                    className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap"
                  >
                    {item.name}
                  </th>
                  <td className="px-6 py-4 text-center">{item.quantity}</td>
                  <td className="px-6 py-4 text-right">
                    {item.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold">
                    {(
                      item.price *
                      item.quantity *
                      (1 - item.discount / 100)
                    ).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DocumentWrapper>

        {/* Échéancier de paiement */}
        <div className="print:hidden">
          <PaymentScheduleManager
            invoiceId={String(invoice.id)}
            totalAmount={invoice.total}
            remainingAmount={balance}
          />
        </div>
      </div>
    </>
  );
};

export default ViewInvoice;
