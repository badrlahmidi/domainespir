import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCreditNotes } from '../../context/CreditNoteContext';
import { PrinterIcon } from '../../components/icons/Icons';
import { useSettings } from '../../context/SettingsContext';
import DocumentWrapper from '../../components/document/DocumentWrapper';
import Breadcrumbs from '../../components/Breadcrumbs';
import { PageHeader } from '../../components/ui';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ViewCreditNote: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCreditNoteById } = useCreditNotes();
  const { settings } = useSettings();

  const creditNote = getCreditNoteById(id!);

  const generatePdf = () => {
    if (!creditNote) return;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.addImage(settings.companyLogoUrl, 'PNG', 14, 15, 50, 20);

    doc.setFontSize(22);
    doc.setTextColor(settings.documentAccentColor);
    doc.text("NOTE D'AVOIR", pageWidth - 14, 22, { align: 'right' });
    doc.setFontSize(10);
    doc.setTextColor(40);
    doc.text(`Avoir N°: ${creditNote.id}`, pageWidth - 14, 30, {
      align: 'right',
    });
    doc.text(`Date: ${creditNote.date}`, pageWidth - 14, 35, {
      align: 'right',
    });
    doc.text(`Commande d'origine: ${creditNote.orderId}`, pageWidth - 14, 40, {
      align: 'right',
    });

    doc.setFontSize(10);
    doc.setTextColor(settings.documentAccentColor);
    doc.text('CLIENT', 14, 50);
    doc.setTextColor(40);
    doc.setFontSize(12).setFont(undefined, 'bold');
    doc.text(creditNote.client.pvName, 14, 56);
    doc.setFontSize(10).setFont(undefined, 'normal');
    doc.text(`Ville: ${creditNote.client.city}`, 14, 61);

    const tableColumn = [
      'Article',
      'Qté Retournée',
      'Valeur U. HT',
      'Total Ligne HT',
    ];
    const tableRows = (creditNote.items || []).map(item => {
      const priceAfterDiscount = item.price * (1 - item.discount / 100);
      const lineValue = priceAfterDiscount * item.quantity;
      return [
        item.name,
        item.quantity,
        priceAfterDiscount.toFixed(2),
        lineValue.toFixed(2),
      ];
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 70,
      headStyles: { fillColor: settings.documentAccentColor },
    });

    const finalY = (doc as any).lastAutoTable.finalY;

    doc.setFontSize(10);
    doc.text(`Total HT:`, 150, finalY + 10, { align: 'right' });
    doc.text(
      `${creditNote.subtotal.toFixed(2)} MAD`,
      pageWidth - 14,
      finalY + 10,
      { align: 'right' }
    );
    doc.text(`Total TVA:`, 150, finalY + 15, { align: 'right' });
    doc.text(
      `${creditNote.taxTotal.toFixed(2)} MAD`,
      pageWidth - 14,
      finalY + 15,
      { align: 'right' }
    );
    doc.setFont(undefined, 'bold');
    doc.text(`Total Avoir TTC:`, 150, finalY + 20, { align: 'right' });
    doc.text(
      `${creditNote.total.toFixed(2)} MAD`,
      pageWidth - 14,
      finalY + 20,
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

  if (!creditNote) {
    return <div className="text-center p-10">Avoir non trouvé.</div>;
  }

  const documentInfo = [
    { label: 'Avoir N°', value: creditNote.id },
    { label: 'Date', value: creditNote.date },
    {
      label: "Commande d'origine",
      value: creditNote.orderId,
      link: `/commandes/consulter/${creditNote.orderId}`,
    },
  ];

  const totals = [
    { label: 'Total HT', value: creditNote.subtotal.toFixed(2) + ' MAD' },
    { label: 'Total TVA', value: creditNote.taxTotal.toFixed(2) + ' MAD' },
    {
      label: 'Total Avoir TTC',
      value: `${creditNote.total.toFixed(2)} MAD`,
      isBold: true,
      isTotal: true,
    },
  ];

  return (
    <div className="container mx-auto">
      <Breadcrumbs
        items={[
          { label: 'Avoirs', path: '/avoirs/liste' },
          { label: `Avoir ${creditNote.id}` },
        ]}
        className="mb-4 print:hidden"
      />
      <div className="print:hidden mb-6">
        <PageHeader
          title="Avoir"
          subtitle={String(creditNote.id)}
          backTo={{ label: 'Liste des avoirs', path: '/avoirs/liste' }}
          actions={
            <>
              <button
                type="button"
                onClick={generatePdf}
                className="flex items-center gap-2 bg-lime-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-lime-700"
                aria-label="Imprimer ou aperçu PDF"
              >
                <PrinterIcon className="h-5 w-5" /> Imprimer / Aperçu
              </button>
              <button
                type="button"
                onClick={() => navigate(`/avoirs/modifier/${creditNote.id}`)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
                aria-label="Modifier l'avoir"
              >
                Modifier
              </button>
            </>
          }
        />
      </div>

      <DocumentWrapper
        title="NOTE D'AVOIR"
        client={creditNote.client as any}
        documentInfo={documentInfo as any}
        totals={totals}
        footerText="Cet avoir est à valoir sur votre prochaine commande."
      >
        <div className="mb-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700">Raison du retour:</h3>
          <p className="text-gray-600 italic">{creditNote.reason}</p>
        </div>

        <h3 className="text-xl font-semibold mb-4 text-gray-700">
          Articles Retournés
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead
              style={{ backgroundColor: settings.documentAccentColor }}
              className="text-xs text-white uppercase"
            >
              <tr>
                <th scope="col" className="px-6 py-3 rounded-tl-lg">
                  Article
                </th>
                <th scope="col" className="px-6 py-3 text-center">
                  Qté Retournée
                </th>
                <th scope="col" className="px-6 py-3 text-right">
                  Valeur U. HT
                </th>
                <th scope="col" className="px-6 py-3 text-right rounded-tr-lg">
                  Total Ligne HT
                </th>
              </tr>
            </thead>
            <tbody>
              {(creditNote.items || []).map(item => {
                const priceAfterDiscount =
                  item.price * (1 - item.discount / 100);
                const lineValue = priceAfterDiscount * item.quantity;
                return (
                  <tr key={item.id} className="bg-white border-b">
                    <th
                      scope="row"
                      className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap"
                    >
                      {item.name}
                    </th>
                    <td className="px-6 py-4 text-center">{item.quantity}</td>
                    <td className="px-6 py-4 text-right">
                      {priceAfterDiscount.toFixed(2)} MAD
                    </td>
                    <td className="px-6 py-4 text-right font-semibold">
                      {lineValue.toFixed(2)} MAD
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </DocumentWrapper>
    </div>
  );
};

export default ViewCreditNote;
