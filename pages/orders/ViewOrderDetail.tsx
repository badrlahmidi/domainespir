import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useOrders } from '../../context/OrderContext';
import {
  ArrowUturnLeftIcon,
  PencilSquareIcon,
  PrinterIcon,
  CheckIcon,
  DocumentTextIcon,
  CreditCardIcon,
} from '../../components/icons/Icons';
import type { Order, OrderStatus } from '@/types';
import { useSettings } from '../../context/SettingsContext';
import DocumentWrapper from '../../components/document/DocumentWrapper';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const LifecycleTracker: React.FC<{ order: Order }> = ({ order }) => {
  const { status, deliveryNoteId, invoiceId, creditNoteId } = order;

  const steps: {
    name: string;
    status: OrderStatus;
    docId?: string;
    path?: string;
  }[] = [
    { name: 'Créée', status: 'En attente' },
    { name: 'Validée', status: 'Validée' },
    {
      name: 'Livrée',
      status: 'Livré',
      docId: deliveryNoteId,
      path: `/bl/consulter/`,
    },
    {
      name: 'Facturée',
      status: 'Facturé',
      docId: invoiceId,
      path: `/factures/consulter/`,
    },
  ];

  const getStepClass = (
    stepStatus: Order['status'],
    orderStatus: Order['status']
  ) => {
    const statusOrder: Order['status'][] = [
      'En attente',
      'Validée',
      'Livré',
      'Facturé',
    ];
    const stepIndex = statusOrder.indexOf(stepStatus);
    const orderIndex = statusOrder.indexOf(orderStatus);

    if (orderStatus === 'Annulée')
      return 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400';
    if (stepIndex <= orderIndex) return 'bg-lime-500 text-white';
    return 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
  };

  if (status === 'Annulée') {
    return (
      <div className="bg-red-100 dark:bg-red-900 border border-red-200 dark:border-red-700 p-4 rounded-lg text-center">
        <p className="font-semibold text-red-800 dark:text-red-200">
          Cette commande a été annulée.
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
      {steps.map((step, index) => (
        <React.Fragment key={step.name}>
          <div className="flex flex-col items-center text-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${getStepClass(step.status, status)}`}
            >
              <CheckIcon className="h-6 w-6" />
            </div>
            <p className="mt-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
              {step.name}
            </p>
            {step.docId && (
              <Link
                to={`${step.path}${step.docId}`}
                className="text-xs text-blue-500 hover:underline"
              >
                {step.docId}
              </Link>
            )}
          </div>
          {index < steps.length - 1 && (
            <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 mx-2"></div>
          )}
        </React.Fragment>
      ))}
      {creditNoteId && (
        <>
          <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 mx-2"></div>
          <div className="flex flex-col items-center text-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg bg-yellow-500 text-white`}
            >
              <ArrowUturnLeftIcon className="h-6 w-6" />
            </div>
            <p className="mt-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
              Retour
            </p>
            <Link
              to={`/avoirs/consulter/${creditNoteId}`}
              className="text-xs text-blue-500 hover:underline"
            >
              {creditNoteId}
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

const ViewOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getOrderById, loading } = useOrders();
  const { settings } = useSettings();

  const order = getOrderById(id!);

  const generatePdf = () => {
    if (!order) return;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.addImage(settings.companyLogoUrl, 'PNG', 14, 15, 50, 20);

    doc.setFontSize(22);
    doc.setTextColor(settings.documentAccentColor);
    doc.text('BON DE COMMANDE', pageWidth - 14, 22, { align: 'right' });
    doc.setFontSize(10);
    doc.setTextColor(40);
    doc.text(`Bon de Commande N°: ${order.id}`, pageWidth - 14, 30, {
      align: 'right',
    });
    doc.text(`Date de Commande: ${order.date}`, pageWidth - 14, 35, {
      align: 'right',
    });
    doc.text(`Commercial: ${order.salesperson}`, pageWidth - 14, 40, {
      align: 'right',
    });

    doc.setFontSize(10);
    doc.setTextColor(settings.documentAccentColor);
    doc.text('CLIENT', 14, 50);
    doc.setTextColor(40);
    doc.setFontSize(12).setFont(undefined, 'bold');
    doc.text(order.client.pvName, 14, 56);
    doc.setFontSize(10).setFont(undefined, 'normal');
    doc.text(`Ville: ${order.client.city}`, 14, 61);

    const tableColumn = [
      'Désignation',
      'Qté',
      'PU H.T (DH)',
      '% Remise',
      'Montant Remise',
      'Montant H.T',
    ];
    const tableRows = order.items.map(item => {
      const itemTotal = item.price * item.quantity;
      const discountAmount = itemTotal * (item.discount / 100);
      const finalAmount = itemTotal - discountAmount;
      return [
        item.name,
        item.quantity,
        item.price.toFixed(2),
        item.discount > 0 ? `${item.discount}%` : '-',
        discountAmount > 0 ? discountAmount.toFixed(2) : '-',
        finalAmount.toFixed(2),
      ];
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 70,
      headStyles: { fillColor: settings.documentAccentColor },
    });

    const finalY = (doc as any).lastAutoTable.finalY;
    const subtotalHTBeforeDiscount = order.items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
    const totalDiscountAmount = subtotalHTBeforeDiscount - order.subtotal;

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
    doc.text(`${order.subtotal.toFixed(2)} MAD`, pageWidth - 14, finalY + 20, {
      align: 'right',
    });

    doc.setFont(undefined, 'normal');
    doc.text(`TVA (20%):`, 150, finalY + 25, { align: 'right' });
    doc.text(`${order.taxTotal.toFixed(2)} MAD`, pageWidth - 14, finalY + 25, {
      align: 'right',
    });

    doc.setFont(undefined, 'bold');
    doc.text(`Total TTC:`, 150, finalY + 30, { align: 'right' });
    doc.text(`${order.total.toFixed(2)} MAD`, pageWidth - 14, finalY + 30, {
      align: 'right',
    });

    // Notes de commande (si présentes)
    if (order.orderNote) {
      let noteY = finalY + 40;
      doc
        .setFontSize(11)
        .setTextColor(settings.documentAccentColor)
        .setFont(undefined, 'bold');
      doc.text('Notes de commande', 14, noteY);
      doc.setFont(undefined, 'normal').setTextColor(40);
      noteY += 6;
      const pm = order.orderNote.paymentMethods?.length
        ? order.orderNote.paymentMethods.join(', ')
        : 'Aucun';
      doc.text(`Paiement: ${pm}`, 14, noteY);
      noteY += 5;
      if (order.orderNote.desiredDeliveryDate) {
        doc.text(
          `Livraison souhaitée: ${order.orderNote.desiredDeliveryDate}`,
          14,
          noteY
        );
        noteY += 5;
      }
      if (order.orderNote.additionalNotes) {
        const split = doc.splitTextToSize(
          order.orderNote.additionalNotes,
          pageWidth - 28
        );
        doc.text(split, 14, noteY);
      }
    }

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

  if (loading) {
    return <div className="text-center p-10">Chargement de la commande...</div>;
  }

  if (!order || !order.client || !Array.isArray(order.items)) {
    return (
      <div className="container mx-auto text-center py-10">
        <h1 className="text-2xl font-bold text-red-500">
          Commande non trouvée ou données invalides
        </h1>
        <p className="text-gray-600 my-4">
          Cette commande est peut-être incomplète ou a été supprimée.
        </p>
        <button
          onClick={() => navigate('/commandes/liste')}
          className="bg-lime-600 text-white px-4 py-2 rounded-lg"
        >
          Retour à la liste des commandes
        </button>
      </div>
    );
  }

  const subtotalHTBeforeDiscount = order.items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const totalDiscountAmount = subtotalHTBeforeDiscount - order.subtotal;

  const documentInfo = [
    { label: 'Bon de Commande N°', value: String(order.id) },
    { label: 'Date de Commande', value: order.date },
    { label: 'Commercial', value: order.salesperson },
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
      value: order.subtotal.toFixed(2) + ' MAD',
      isBold: true,
    },
    { label: 'TVA (20%)', value: `${order.taxTotal.toFixed(2)} MAD` },
    {
      label: 'Total TTC',
      value: `${order.total.toFixed(2)} MAD`,
      isBold: true,
      isTotal: true,
      className: 'text-lg',
    },
  ];

  return (
    <div className="container mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Détails de la Commande
          </h1>
          <p className="text-lg text-lime-600 dark:text-lime-400 font-semibold">
            {order.id}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['Livré', 'Facturé'].includes(order.status) &&
            !order.creditNoteId && (
              <button
                onClick={() => navigate(`/avoirs/creer/${order.id}`)}
                className="flex items-center gap-2 bg-yellow-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-yellow-600"
              >
                <ArrowUturnLeftIcon className="h-5 w-5" /> Créer Avoir
              </button>
            )}
          {order.status === 'En attente' && (
            <button
              onClick={() => navigate(`/commandes/details/${order.id}`)}
              className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600"
            >
              <PencilSquareIcon className="h-5 w-5" /> Modifier
            </button>
          )}
          <button
            onClick={generatePdf}
            className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-600"
          >
            <PrinterIcon className="h-5 w-5" /> Imprimer / Aperçu
          </button>
        </div>
      </div>

      <div className="print:hidden">
        <LifecycleTracker order={order} />
      </div>

      {/* Bloc Notes de commande si présent */}
      {order.orderNote && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 flex items-center">
            <DocumentTextIcon className="h-5 w-5 mr-2 text-lime-600" />
            Notes de commande
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-start">
              <CreditCardIcon className="h-4 w-4 mr-2 text-gray-600 dark:text-gray-300 mt-0.5" />
              <div>
                <p className="text-gray-600 dark:text-gray-300">Paiement</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {order.orderNote.paymentMethods?.length
                    ? order.orderNote.paymentMethods.join(', ')
                    : 'Aucun'}
                </p>
              </div>
            </div>
            {order.orderNote.desiredDeliveryDate && (
              <div>
                <p className="text-gray-600 dark:text-gray-300">
                  Livraison souhaitée
                </p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {order.orderNote.desiredDeliveryDate}
                </p>
              </div>
            )}
            {order.orderNote.additionalNotes && (
              <div className="md:col-span-2">
                <p className="text-gray-600 dark:text-gray-300">
                  Notes supplémentaires
                </p>
                <div className="mt-1 whitespace-pre-wrap bg-gray-50 dark:bg-gray-700 p-3 rounded text-gray-700 dark:text-gray-200">
                  {order.orderNote.additionalNotes}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <DocumentWrapper
        title="Bon de Commande"
        documentInfo={documentInfo}
        client={order.client as any}
        totals={totals}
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
              <th scope="col" className="px-6 py-3 text-center">
                % Remise
              </th>
              <th scope="col" className="px-6 py-3 text-right">
                Montant Remise
              </th>
              <th scope="col" className="px-6 py-3 text-right rounded-tr-lg">
                Montant H.T
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map(item => {
              const itemTotal = item.price * item.quantity;
              const discountAmount = itemTotal * (item.discount / 100);
              const finalAmount = itemTotal - discountAmount;
              return (
                <tr
                  key={item.id}
                  className="bg-white border-b hover:bg-gray-50"
                >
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
                  <td className="px-6 py-4 text-center text-red-500">
                    {item.discount > 0 ? `${item.discount}%` : '-'}
                  </td>
                  <td className="px-6 py-4 text-right text-red-500">
                    {discountAmount > 0 ? discountAmount.toFixed(2) : '-'}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold">
                    {finalAmount.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </DocumentWrapper>
    </div>
  );
};

export default ViewOrderDetail;
