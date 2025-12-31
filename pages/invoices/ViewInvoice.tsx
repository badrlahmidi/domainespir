import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInvoices } from '../../context/InvoiceContext';
import { useOrders } from '../../context/OrderContext';
import { useCreditNotes } from '../../context/CreditNoteContext';
import type { Payment, CartItem } from '../../types';
import { PrinterIcon, TrashIcon } from '../../components/icons/Icons';
import { useSettings } from '../../context/SettingsContext';
import DocumentWrapper from '../../components/document/DocumentWrapper';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ConfirmationModal from '../../components/ConfirmationModal';
import PaymentScheduleManager from '../../components/PaymentScheduleManager';

const ViewInvoice: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { getInvoiceById, addPaymentToInvoice, deletePaymentFromInvoice } = useInvoices();
    const { getOrderById } = useOrders();
    const { creditNotes } = useCreditNotes();
    const { settings } = useSettings();
    
    const invoice = getInvoiceById(id!);

    const [paymentAmount, setPaymentAmount] = useState<number>(0);
    const [paymentMethod, setPaymentMethod] = useState<Payment['method']>(settings.paymentMethods[0] || '');
    const [paymentToDelete, setPaymentToDelete] = useState<Payment | null>(null);
    
    const invoiceItems = useMemo(() => {
        if (!invoice) return [];

        const itemMap = new Map<number, CartItem>();
        invoice.orderIds.forEach(orderId => {
            const order = getOrderById(orderId);
            order?.items.forEach(item => {
                const existing = itemMap.get(item.id);
                if (existing) {
                    existing.quantity += item.quantity;
                } else {
                    itemMap.set(item.id, { ...item });
                }
            });
        });

        const relatedCreditNotes = creditNotes.filter(cn => invoice.orderIds.includes(cn.orderId));

        relatedCreditNotes.forEach(cn => {
            cn.items.forEach(returnedItem => {
                if (itemMap.has(returnedItem.id)) {
                    const invoiceItem = itemMap.get(returnedItem.id)!;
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
        doc.text("FACTURE", pageWidth - 14, 22, { align: 'right' });
        doc.setFontSize(10);
        doc.setTextColor(40);
        doc.text(`Fact n°: ${invoice.id}`, pageWidth - 14, 30, { align: 'right' });
        doc.text(`Réf. BL: ${invoice.deliveryNoteId || '-'}`, pageWidth - 14, 35, { align: 'right' });
        doc.text(`Réf. BC: ${invoice.orderIds.join(', ')}`, pageWidth - 14, 40, { align: 'right' });
        doc.text(`Date: ${invoice.date}`, pageWidth - 14, 45, { align: 'right' });

        doc.setFontSize(10);
        doc.setTextColor(settings.documentAccentColor);
        doc.text("CLIENT", 14, 50);
        doc.setTextColor(40);
        doc.setFontSize(12).setFont(undefined, 'bold');
        doc.text(invoice.client.pvName, 14, 56);
        doc.setFontSize(10).setFont(undefined, 'normal');
        doc.text(`ICE: -`, 14, 61);
        doc.text(`Ville: ${invoice.client.city}`, 14, 66);

        const tableColumn = ["Référence", "Désignation", "Qté", "PU (HT)", "Montant (HT)"];
        const tableRows = invoiceItems.map(item => [
            item.id,
            item.name,
            item.quantity,
            item.price.toFixed(2),
            (item.price * item.quantity * (1 - item.discount / 100)).toFixed(2)
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 75,
            headStyles: { fillColor: settings.documentAccentColor }
        });

        const finalY = (doc as any).lastAutoTable.finalY;
        const subtotalHTBeforeDiscount = invoiceItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const totalDiscountAmount = subtotalHTBeforeDiscount - invoice.subtotal;

        doc.setFontSize(10);
        doc.text(`Total HT:`, 150, finalY + 10, { align: 'right' });
        doc.text(`${subtotalHTBeforeDiscount.toFixed(2)} MAD`, pageWidth - 14, finalY + 10, { align: 'right' });
        
        if (totalDiscountAmount > 0) {
             doc.text(`Remise:`, 150, finalY + 15, { align: 'right' });
             doc.text(`- ${totalDiscountAmount.toFixed(2)} MAD`, pageWidth - 14, finalY + 15, { align: 'right' });
        }
        
        doc.setFont(undefined, 'bold');
        doc.text(`Net Commercial:`, 150, finalY + 20, { align: 'right' });
        doc.text(`${invoice.subtotal.toFixed(2)} MAD`, pageWidth - 14, finalY + 20, { align: 'right' });

        doc.setFont(undefined, 'normal');
        doc.text(`TVA (20%):`, 150, finalY + 25, { align: 'right' });
        doc.text(`${invoice.taxTotal.toFixed(2)} MAD`, pageWidth - 14, finalY + 25, { align: 'right' });

        doc.setFont(undefined, 'bold');
        doc.text(`Total Net à payer:`, 150, finalY + 30, { align: 'right' });
        doc.text(`${invoice.total.toFixed(2)} MAD`, pageWidth - 14, finalY + 30, { align: 'right' });
        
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
    
    const handleAddPayment = (e: React.FormEvent) => {
        e.preventDefault();
        if (paymentAmount > 0 && paymentMethod && invoice) {
            addPaymentToInvoice(invoice.id, { amount: paymentAmount, method: paymentMethod });
            setPaymentAmount(0);
        }
    };

    const handleDeletePayment = () => {
        if (paymentToDelete && invoice) {
            deletePaymentFromInvoice(invoice.id, paymentToDelete.id);
            setPaymentToDelete(null);
        }
    };

    if (!invoice) {
        return <div className="text-center p-10">Facture non trouvée.</div>;
    }

    const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
    const balance = parseFloat((invoice.total - totalPaid).toFixed(2));
    
    const subtotalHTBeforeDiscount = invoiceItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const totalDiscountAmount = subtotalHTBeforeDiscount - invoice.subtotal;

    const documentInfo = [
        { label: 'Fact n°', value: invoice.id },
        { label: 'Réf. BL', value: invoice.deliveryNoteId || '-' },
        { label: 'Réf. BC', value: invoice.orderIds.join(', ') },
        { label: 'Date', value: invoice.date },
    ];
    
    const totals = [
        { label: 'Total HT', value: subtotalHTBeforeDiscount.toFixed(2) + ' MAD' },
        ...(totalDiscountAmount > 0 ? [{ label: 'Remise', value: `- ${totalDiscountAmount.toFixed(2)} MAD`, className: 'text-red-500' }] : []),
        { label: 'Net Commercial', value: invoice.subtotal.toFixed(2) + ' MAD', isBold: true },
        { label: 'TVA (20%)', value: invoice.taxTotal.toFixed(2) + ' MAD' },
        { label: 'Total Net à payer', value: `${invoice.total.toFixed(2)} MAD`, isBold: true, isTotal: true, className: 'text-lg'},
        ...(totalPaid > 0 ? [{ label: 'Total Payé', value: `- ${totalPaid.toFixed(2)} MAD`, className: 'text-lime-600' }] : []),
        ...(balance > 0 && totalPaid > 0 ? [{ label: 'Solde Dû', value: `${balance.toFixed(2)} MAD`, isBold: true, className: 'text-red-600' }] : []),
    ];

    return (
        <>
            <div className="container mx-auto space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Facture</h1>
                        <p className="text-lg text-orange-600 dark:text-orange-400 font-semibold">{invoice.id}</p>
                    </div>
                    <div className="flex gap-2">
                         <button onClick={generatePdf} className="flex items-center gap-2 bg-lime-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-lime-700">
                            <PrinterIcon className="h-5 w-5"/> Imprimer / Aperçu
                        </button>
                        <button onClick={() => navigate('/factures/liste')} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300">
                            Retour
                        </button>
                    </div>
                </div>

                <DocumentWrapper
                    title="FACTURE"
                    documentInfo={documentInfo}
                    client={invoice.client}
                    totals={totals}
                    footerText={settings.invoiceFooterText}
                    bankDetails={settings.bankDetails}
                >
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead style={{backgroundColor: settings.documentAccentColor}} className="text-xs text-white uppercase">
                            <tr>
                                <th scope="col" className="px-6 py-3 rounded-tl-lg">Référence</th>
                                <th scope="col" className="px-6 py-3">Désignation</th>
                                <th scope="col" className="px-6 py-3 text-center">Qté</th>
                                <th scope="col" className="px-6 py-3 text-right">PU (HT)</th>
                                <th scope="col" className="px-6 py-3 text-right rounded-tr-lg">Montant (HT)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoiceItems.map(item => (
                                <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">{item.id}</td>
                                    <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{item.name}</th>
                                    <td className="px-6 py-4 text-center">{item.quantity}</td>
                                    <td className="px-6 py-4 text-right">{item.price.toFixed(2)}</td>
                                    <td className="px-6 py-4 text-right font-semibold">{(item.price * item.quantity * (1 - item.discount / 100)).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </DocumentWrapper>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Historique des Paiements</h3>
                        {invoice.payments.length > 0 ? (
                            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                                {invoice.payments.map(p => (
                                    <li key={p.id} className="py-3 flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold text-gray-800 dark:text-white">{p.amount.toFixed(2)} MAD</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{p.date} - {p.method}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-lime-600">Encaissé</span>
                                            <button onClick={() => setPaymentToDelete(p)} className="text-red-500 hover:text-red-700" title="Supprimer le paiement">
                                                <TrashIcon className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500 dark:text-gray-400">Aucun paiement enregistré.</p>
                        )}
                    </div>

                    {invoice.status !== 'Payée' && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Enregistrer un Paiement</h3>
                        <form onSubmit={handleAddPayment} className="space-y-4">
                            <div>
                                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Montant</label>
                                <input
                                    type="number"
                                    id="amount"
                                    value={paymentAmount}
                                    onChange={e => setPaymentAmount(Number(e.target.value))}
                                    max={balance}
                                    step="0.01"
                                    required
                                    className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-lime-500 focus:border-lime-500"
                                />
                            </div>
                            <div>
                                <label htmlFor="method" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Méthode</label>
                                <select
                                    id="method"
                                    value={paymentMethod}
                                    onChange={e => setPaymentMethod(e.target.value as Payment['method'])}
                                    className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-lime-500 focus:border-lime-500"
                                >
                                    {settings.paymentMethods.map(method => (
                                        <option key={method} value={method}>{method}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="text-right">
                                 <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
                                    Ajouter Paiement
                                </button>
                            </div>
                        </form>
                    </div>
                    )}
                </div>

                {/* Échéancier de paiement */}
                <div className="print:hidden">
                    <PaymentScheduleManager
                        invoiceId={invoice.id}
                        totalAmount={invoice.total}
                        remainingAmount={balance}
                    />
                </div>
            </div>
            <ConfirmationModal
                isOpen={!!paymentToDelete}
                onClose={() => setPaymentToDelete(null)}
                onConfirm={handleDeletePayment}
                title="Confirmer la suppression du paiement"
                message={`Êtes-vous sûr de vouloir supprimer ce paiement de ${paymentToDelete?.amount.toFixed(2)} MAD ? Cette action est irréversible.`}
            />
        </>
    );
};

export default ViewInvoice;