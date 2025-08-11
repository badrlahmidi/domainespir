import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCreditNotes } from '../../context/CreditNoteContext';
import { PrinterIcon } from '../../components/icons/Icons';
import { useSettings } from '../../context/SettingsContext';
import DocumentWrapper from '../../components/document/DocumentWrapper';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const ViewCreditNote: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { getCreditNoteById } = useCreditNotes();
    const { settings } = useSettings();
    
    const creditNote = getCreditNoteById(id!);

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

    if (!creditNote) {
        return <div className="text-center p-10">Avoir non trouvé.</div>;
    }

    const documentInfo = [
        { label: 'Avoir N°', value: creditNote.id },
        { label: 'Date', value: creditNote.date },
        { label: 'Commande d\'origine', value: creditNote.orderId, link: `/commandes/consulter/${creditNote.orderId}`},
    ];

    const totals = [
        { label: 'Total HT', value: creditNote.subtotal.toFixed(2) + ' MAD' },
        { label: 'Total TVA', value: creditNote.taxTotal.toFixed(2) + ' MAD' },
        { label: 'Total Avoir TTC', value: `${creditNote.total.toFixed(2)} MAD`, isBold: true, isTotal: true },
    ];

    return (
        <div className="container mx-auto">
            {/* Header - HIDDEN ON PRINT */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 print:hidden">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Avoir</h1>
                    <p className="text-lg text-yellow-600 dark:text-yellow-400 font-semibold">{creditNote.id}</p>
                </div>
                <div className="flex gap-2">
                     <button onClick={generatePdf} className="flex items-center gap-2 bg-lime-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-lime-700">
                        <PrinterIcon className="h-5 w-5"/> Imprimer / Aperçu
                    </button>
                    <button onClick={() => navigate('/avoirs/liste')} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300">
                        Retour à la liste
                    </button>
                </div>
            </div>

            <DocumentWrapper
                title="NOTE D'AVOIR"
                client={creditNote.client}
                documentInfo={documentInfo}
                totals={totals}
                footerText="Cet avoir est à valoir sur votre prochaine commande."
            >
                <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-700">Raison du retour:</h3>
                    <p className="text-gray-600 italic">{creditNote.reason}</p>
                </div>

                <h3 className="text-xl font-semibold mb-4 text-gray-700">Articles Retournés</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead style={{backgroundColor: settings.documentAccentColor}} className="text-xs text-white uppercase">
                            <tr>
                                <th scope="col" className="px-6 py-3 rounded-tl-lg">Article</th>
                                <th scope="col" className="px-6 py-3 text-center">Qté Retournée</th>
                                <th scope="col" className="px-6 py-3 text-right">Valeur U. HT</th>
                                <th scope="col" className="px-6 py-3 text-right rounded-tr-lg">Total Ligne HT</th>
                            </tr>
                        </thead>
                        <tbody>
                            {creditNote.items.map(item => {
                                const priceAfterDiscount = item.price * (1 - item.discount / 100);
                                const lineValue = priceAfterDiscount * item.quantity;
                                return (
                                <tr key={item.id} className="bg-white border-b">
                                    <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{item.name}</th>
                                    <td className="px-6 py-4 text-center">{item.quantity}</td>
                                    <td className="px-6 py-4 text-right">{priceAfterDiscount.toFixed(2)} MAD</td>
                                    <td className="px-6 py-4 text-right font-semibold">{lineValue.toFixed(2)} MAD</td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </DocumentWrapper>
        </div>
    );
};

export default ViewCreditNote;