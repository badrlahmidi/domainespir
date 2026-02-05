import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDeliveryNotes } from '../../context/DeliveryNoteContext';
import { useOrders } from '../../context/OrderContext';
import { PrinterIcon } from '../../components/icons/Icons';
import { useSettings } from '../../context/SettingsContext';
import DocumentWrapper from '../../components/document/DocumentWrapper';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ViewDeliveryNote: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getDeliveryNoteById } = useDeliveryNotes();
  const { getOrderById } = useOrders();
  const { settings } = useSettings();

  const deliveryNote = getDeliveryNoteById(id!);

  const generatePdf = () => {
    if (!deliveryNote) return;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.addImage(settings.companyLogoUrl, 'PNG', 14, 15, 50, 20);

    doc.setFontSize(22);
    doc.setTextColor(settings.documentAccentColor);
    doc.text('BON DE LIVRAISON', pageWidth - 14, 22, { align: 'right' });
    doc.setFontSize(10);
    doc.setTextColor(40);
    doc.text(`Bon de Livraison N°: ${deliveryNote.id}`, pageWidth - 14, 30, {
      align: 'right',
    });
    doc.text(`Date de Livraison: ${deliveryNote.date}`, pageWidth - 14, 35, {
      align: 'right',
    });
    doc.text(
      `Bon de Commande N°: ${deliveryNote.orderId}`,
      pageWidth - 14,
      40,
      { align: 'right' }
    );

    doc.setFontSize(10);
    doc.setTextColor(settings.documentAccentColor);
    doc.text('CLIENT', 14, 50);
    doc.setTextColor(40);
    doc.setFontSize(12).setFont(undefined, 'bold');
    doc.text(deliveryNote.client.pvName, 14, 56);
    doc.setFontSize(10).setFont(undefined, 'normal');
    doc.text(`Ville: ${deliveryNote.client.city}`, 14, 61);

    const tableColumn = [
      'Désignation',
      'Qté',
      'PU H.T (DH)',
      'Montant H.T (DH)',
    ];
    const tableRows = deliveryNote.items.map(item => [
      item.name,
      item.quantity,
      item.price.toFixed(2),
      (item.price * item.quantity * (1 - item.discount / 100)).toFixed(2),
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 70,
      headStyles: { fillColor: settings.documentAccentColor },
    });

    const finalY = (doc as any).lastAutoTable.finalY;
    const subtotalHTBeforeDiscount = deliveryNote.items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
    const totalDiscountAmount =
      subtotalHTBeforeDiscount - deliveryNote.subtotal;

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
      `${deliveryNote.subtotal.toFixed(2)} MAD`,
      pageWidth - 14,
      finalY + 20,
      { align: 'right' }
    );

    doc.setFont(undefined, 'normal');
    doc.text(`TVA (20%):`, 150, finalY + 25, { align: 'right' });
    doc.text(
      `${deliveryNote.taxTotal.toFixed(2)} MAD`,
      pageWidth - 14,
      finalY + 25,
      { align: 'right' }
    );

    doc.setFont(undefined, 'bold');
    doc.text(`Total TTC:`, 150, finalY + 30, { align: 'right' });
    doc.text(
      `${deliveryNote.total.toFixed(2)} MAD`,
      pageWidth - 14,
      finalY + 30,
      { align: 'right' }
    );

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

  if (!deliveryNote) {
    return <div className="text-center p-10">Bon de livraison non trouvé.</div>;
  }

  const order = getOrderById(String(deliveryNote.orderId));

  const documentInfo = [
    { label: 'Bon de Livraison N°', value: String(deliveryNote.id) },
    { label: 'Date de Livraison', value: deliveryNote.date },
    {
      label: 'Bon de Commande N°',
      value: String(deliveryNote.orderId),
      link: `/commandes/consulter/${deliveryNote.orderId}`,
    },
  ];

  const subtotalHTBeforeDiscount = deliveryNote.items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const totalDiscountAmount = subtotalHTBeforeDiscount - deliveryNote.subtotal;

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
      value: deliveryNote.subtotal.toFixed(2) + ' MAD',
      isBold: true,
    },
    { label: 'TVA (20%)', value: deliveryNote.taxTotal.toFixed(2) + ' MAD' },
    {
      label: 'Total TTC',
      value: `${deliveryNote.total.toFixed(2)} MAD`,
      isBold: true,
      isTotal: true,
    },
  ];

  return (
    <div className="container mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Bon de Livraison
          </h1>
          <p className="text-lg text-purple-600 dark:text-purple-400 font-semibold">
            {deliveryNote.id}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={generatePdf}
            className="flex items-center gap-2 bg-lime-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-lime-700"
          >
            <PrinterIcon className="h-5 w-5" /> Imprimer / Aperçu
          </button>
          <button
            onClick={() => navigate('/bl/liste')}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300"
          >
            Retour à la liste
          </button>
        </div>
      </div>

      <DocumentWrapper
        title="Bon de Livraison"
        client={deliveryNote.client as any}
        documentInfo={documentInfo}
        totals={totals}
        signatureSection
      >
        <table className="w-full text-sm text-left text-gray-500">
          <thead
            style={{ backgroundColor: settings.documentAccentColor }}
            className="text-xs text-white uppercase"
          >
            <tr>
              <th scope="col" className="px-6 py-3 rounded-tl-lg">
                Désignation
              </th>
              <th scope="col" className="px-6 py-3 text-center">
                Qté
              </th>
              <th scope="col" className="px-6 py-3 text-right">
                PU H.T (DH)
              </th>
              <th scope="col" className="px-6 py-3 text-right rounded-tr-lg">
                Montant H.T (DH)
              </th>
            </tr>
          </thead>
          <tbody>
            {deliveryNote.items.map(item => (
              <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                <th
                  scope="row"
                  className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap"
                >
                  {item.name}
                </th>
                <td className="px-6 py-4 text-center font-semibold">
                  {item.quantity}
                </td>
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
    </div>
  );
};

export default ViewDeliveryNote;
