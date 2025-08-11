import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDeliveryNotes } from '../../context/DeliveryNoteContext';
import { useInvoices } from '../../context/InvoiceContext';
import { useOrders } from '../../context/OrderContext';
import { PrinterIcon, DocumentTextIcon } from '../../components/icons/Icons';
import { useSettings } from '../../context/SettingsContext';
import DocumentWrapper from '../../components/document/DocumentWrapper';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';


const ViewDeliveryNote: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { getDeliveryNoteById } = useDeliveryNotes();
    const { addInvoiceFromOrder } = useInvoices();
    const { getOrderById } = useOrders();
    const { settings } = useSettings();
    
    const deliveryNote = getDeliveryNoteById(id!);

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

    if (!deliveryNote) {
        return <div className="text-center p-10">Bon de livraison non trouvé.</div>;
    }
    
    const order = getOrderById(deliveryNote.orderId);
    
    const handleGenerateInvoice = () => {
        if (order) {
            addInvoiceFromOrder(order);
            const newInvoiceId = `${settings.invoice.prefix}${String(settings.invoice.counter).padStart(4, '0')}`;
            navigate(`/factures/consulter/${newInvoiceId}`);
        }
    }
    
    const documentInfo = [
        { label: 'BL N°', value: deliveryNote.id },
        { label: 'Date', value: deliveryNote.date },
        { label: 'Commande d\'origine', value: deliveryNote.orderId, link: `/commandes/consulter/${deliveryNote.orderId}`},
    ];
    
    const totals = [
        { label: 'Total HT', value: deliveryNote.subtotal.toFixed(2) + ' MAD' },
        { label: 'Total TVA', value: deliveryNote.taxTotal.toFixed(2) + ' MAD' },
        { label: 'Total TTC', value: `${deliveryNote.total.toFixed(2)} MAD`, isBold: true, isTotal: true },
    ];


    return (
        <div className="container mx-auto">
            {/* Header - HIDDEN ON PRINT */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 print:hidden">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Bon de Livraison</h1>
                    <p className="text-lg text-purple-600 dark:text-purple-400 font-semibold">{deliveryNote.id}</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    {order && order.status === 'Livré' && (
                         <button onClick={handleGenerateInvoice} className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-600">
                            <DocumentTextIcon className="h-5 w-5"/> Facturer
                        </button>
                    )}
                     <button onClick={generatePdf} className="flex items-center gap-2 bg-lime-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-lime-700">
                        <PrinterIcon className="h-5 w-5"/> Imprimer / Aperçu
                    </button>
                    <button onClick={() => navigate('/bl/liste')} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300">
                        Retour à la liste
                    </button>
                </div>
            </div>
            
            <DocumentWrapper
                title="Bon de Livraison"
                client={deliveryNote.client}
                documentInfo={documentInfo}
                totals={totals}
                footerText={settings.deliveryNoteFooterText}
                signatureSection
            >
                 <table className="w-full text-sm text-left text-gray-500">
                    <thead style={{backgroundColor: settings.documentAccentColor}} className="text-xs text-white uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3 rounded-tl-lg">Article</th>
                            <th scope="col" className="px-6 py-3 text-center rounded-tr-lg">Quantité Livrée</th>
                        </tr>
                    </thead>
                    <tbody>
                        {deliveryNote.items.map(item => (
                            <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{item.name}</th>
                                <td className="px-6 py-4 text-center font-semibold">{item.quantity}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </DocumentWrapper>

        </div>
    );
};

export default ViewDeliveryNote;