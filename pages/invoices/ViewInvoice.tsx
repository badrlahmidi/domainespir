import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInvoices } from '../../context/InvoiceContext';
import type { Payment } from '../../types';
import { PrinterIcon } from '../../components/icons/Icons';
import { useSettings } from '../../context/SettingsContext';
import DocumentWrapper from '../../components/document/DocumentWrapper';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useOrders } from '../../context/OrderContext'; 

const ViewInvoice: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { getInvoiceById, addPaymentToInvoice } = useInvoices();
	const { getOrderById } = useOrders(); 
    const { settings } = useSettings();
    
    const invoice = getInvoiceById(id!);

    const [paymentAmount, setPaymentAmount] = useState<number>(0);
    const [paymentMethod, setPaymentMethod] = useState<Payment['method']>(settings.paymentMethods[0] || '');

    const generatePdf = async () => {
        const input = document.getElementById('printable-document');
        if (!input) {
            console.error("Element with ID 'printable-document' not found.");
            return;
        }

        const canvas = await html2canvas(input, {
            scale: 2,
            useCORS: true,
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        const imgProps = pdf.getImageProperties(imgData);
        const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;

        while (heightLeft > 0) {
            position -= pdfHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdfHeight;
        }
        
        pdf.output('dataurlnewwindow');
    };

    if (!invoice) {
        return <div className="text-center p-10">Facture non trouvée.</div>;
    }

    const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
    const balance = invoice.total - totalPaid;

    // ✅ CORRECTION : Calculs détaillés pour les remises sur la facture
    const linkedOrders = invoice.orderIds.map(orderId => getOrderById(orderId)).filter(Boolean);
    const subtotalHTBeforeDiscount = linkedOrders.reduce((sum, order) => sum + order!.items.reduce((acc, item) => acc + (item.price * item.quantity), 0), 0);
    const subtotalAfterItemDiscounts = linkedOrders.reduce((sum, order) => sum + order!.items.reduce((acc, item) => acc + (item.price * item.quantity * (1 - item.discount / 100)), 0), 0);
    const totalItemDiscount = subtotalHTBeforeDiscount - subtotalAfterItemDiscounts;
    // Note: Pour une facture fusionnée, le % de remise globale peut être une moyenne. On calcule simplement le montant.
    const globalDiscountAmount = subtotalAfterItemDiscounts - invoice.subtotal;


    const documentInfo = [
        { label: 'Facture N°', value: invoice.id },
        { label: 'Date', value: invoice.date },
        { label: 'Échéance', value: invoice.dueDate },
    ];
    
    const totals = [
        { label: 'Total HT', value: subtotalHTBeforeDiscount.toFixed(2) + ' MAD' },
        ...(totalItemDiscount > 0 ? [{ label: 'Remise sur Articles', value: `- ${totalItemDiscount.toFixed(2)} MAD`, className: 'text-red-500' }] : []),
        ...(globalDiscountAmount > 0 ? [{ label: `Remise Globale`, value: `- ${globalDiscountAmount.toFixed(2)} MAD`, className: 'text-red-500' }] : []),
        { label: 'Total HT après remise', value: invoice.subtotal.toFixed(2) + ' MAD', isBold: true },
        { label: 'Total TVA', value: invoice.taxTotal.toFixed(2) + ' MAD' },
        { label: 'Total TTC', value: `${invoice.total.toFixed(2)} MAD`, isBold: true, className: 'text-lg'},
        { label: 'Total Payé', value: `- ${totalPaid.toFixed(2)} MAD`, className: 'text-lime-600' },
        { label: 'Solde Dû', value: `${balance.toFixed(2)} MAD`, isBold: true, isTotal: true, className: 'text-red-600 text-lg' },
    ];

    return (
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
                            <th scope="col" className="px-6 py-3 rounded-tl-lg">Article</th>
                            <th scope="col" className="px-6 py-3 text-center">Qté</th>
                            <th scope="col" className="px-6 py-3 text-right">Prix U. HT</th>
                            <th scope="col" className="px-6 py-3 text-right">Remise</th>
                            <th scope="col" className="px-6 py-3 text-center">TVA (%)</th>
                            <th scope="col" className="px-6 py-3 text-right rounded-tr-lg">Total HT</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.items.map(item => (
                            <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{item.name}</th>
                                <td className="px-6 py-4 text-center">{item.quantity}</td>
                                <td className="px-6 py-4 text-right">{item.price.toFixed(2)}</td>
                                <td className="px-6 py-4 text-right">{item.discount > 0 ? `${item.discount}%` : '-'}</td>
                                <td className="px-6 py-4 text-center">{item.taxRate}%</td>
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
                                    <span className="text-sm font-bold text-lime-600">Encaissé</span>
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
        </div>
    );
};

export default ViewInvoice;