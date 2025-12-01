import { Button } from "./ui/button"
import { FileDown } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ExportButtonProps {
    title?: string;
    data: any[];
    columns: any[];
    filename?: string;
}

const exportToExcel = (data: any[], columns: any[], filename: string) => {
    try {
        // Preparar los datos para Excel
        const excelData = data.map(row => {
            const newRow: any = {};
            columns.forEach(column => {
                if (column.accessorKey) {
                    newRow[column.header] = row[column.accessorKey];
                }
            });
            return newRow;
        });

        // Crear un nuevo libro de Excel
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(excelData);

        // Agregar la hoja al libro
        XLSX.utils.book_append_sheet(wb, ws, 'Datos');

        // Guardar el archivo
        XLSX.writeFile(wb, `${filename}.xlsx`);
        
        toast.success('Archivo Excel exportado correctamente');
    } catch (error) {
        console.error('Error al exportar a Excel:', error);
        toast.error('Error al exportar a Excel');
    }
};

const exportToPDF = (data: any[], columns: any[], filename: string) => {
    try {
        // Crear un nuevo documento PDF
        const doc = new jsPDF();

        // Preparar los datos para la tabla
        const tableData = data.map(row => {
            const newRow: any[] = [];
            columns.forEach(column => {
                if (column.accessorKey) {
                    newRow.push(row[column.accessorKey]);
                }
            });
            return newRow;
        });

        // Preparar los encabezados
        const headers = columns
            .filter(column => column.accessorKey)
            .map(column => column.header);

        // Agregar la tabla al PDF
        autoTable(doc, {
            head: [headers],
            body: tableData,
            startY: 20,
            theme: 'grid',
            styles: {
                fontSize: 8,
                cellPadding: 2,
            },
            headStyles: {
                fillColor: [41, 128, 185],
                textColor: 255,
                fontSize: 10,
                fontStyle: 'bold',
            },
        });

        // Guardar el archivo
        doc.save(`${filename}.pdf`);
        
        toast.success('Archivo PDF exportado correctamente');
    } catch (error) {
        console.error('Error al exportar a PDF:', error);
        toast.error('Error al exportar a PDF');
    }
};

export default function ExportButton({ data, columns, filename = 'export', title = 'Exportar' }: ExportButtonProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-300 dark:text-gray-200 text-gray-700 dark:hover:bg-gray-700 hover:bg-gray-100 dark:hover:text-white hover:text-gray-900">
                    <FileDown className="w-4 h-4 mr-2" />
                    {title}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="dark:bg-gray-800 bg-white dark:border-gray-700 border-gray-200">
                <DropdownMenuItem 
                    onClick={() => exportToExcel(data, columns, filename)}
                    className="dark:text-gray-200 text-gray-700 dark:hover:bg-gray-700 hover:bg-gray-100 dark:hover:text-white hover:text-gray-900"
                >
                    Excel
                </DropdownMenuItem>
                <DropdownMenuItem 
                    onClick={() => exportToPDF(data, columns, filename)}
                    className="dark:text-gray-200 text-gray-700 dark:hover:bg-gray-700 hover:bg-gray-100 dark:hover:text-white hover:text-gray-900"
                >
                    PDF
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}