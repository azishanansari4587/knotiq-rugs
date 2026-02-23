"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import Papa from "papaparse";
import { Upload, Download, FileSpreadsheet, Loader2, CheckCircle2, XCircle, AlertCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import { importProducts, CSVProductRow } from "@/actions/bulk-import";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function BulkImportPage() {
    const [csvData, setCsvData] = useState<CSVProductRow[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [importResult, setImportResult] = useState<{
        success: boolean;
        message: string;
        stats?: {
            productsCreated: number;
            productsUpdated: number;
            variantsCreated: number;
            categoriesCreated: number;
        };
        errors?: string[];
    } | null>(null);

    // Handle file drop
    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                const data = results.data as CSVProductRow[];

                // Validate required columns
                if (data.length > 0) {
                    const firstRow = data[0];
                    const requiredColumns = ['name', 'slug', 'description', 'basePrice', 'category', 'size', 'color', 'stock', 'sku'];
                    const missingColumns = requiredColumns.filter(col => !(col in firstRow));

                    if (missingColumns.length > 0) {
                        toast.error(`Missing required columns: ${missingColumns.join(', ')}`);
                        return;
                    }
                }

                setCsvData(data);
                setImportResult(null);
                toast.success(`Parsed ${data.length} rows from CSV`);
            },
            error: (error) => {
                toast.error(`Error parsing CSV: ${error.message}`);
            },
        });
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'text/csv': ['.csv'],
            'application/vnd.ms-excel': ['.csv'],
        },
        multiple: false,
    });

    // Handle upload to database
    const handleUpload = async () => {
        if (csvData.length === 0) {
            toast.error("No data to upload");
            return;
        }

        setIsUploading(true);
        setUploadProgress(0);

        // Simulate progress
        const progressInterval = setInterval(() => {
            setUploadProgress((prev) => Math.min(prev + 10, 90));
        }, 200);

        try {
            const result = await importProducts(csvData);
            clearInterval(progressInterval);
            setUploadProgress(100);

            setImportResult(result);

            if (result.success) {
                toast.success(result.message);
                setCsvData([]); // Clear data after successful import
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            clearInterval(progressInterval);
            toast.error("Failed to import products");
            console.error(error);
        } finally {
            setIsUploading(false);
            setTimeout(() => setUploadProgress(0), 1000);
        }
    };

    // Download sample CSV
    const downloadSample = () => {
        const sampleData = [
            {
                name: "Royal Persian Rug",
                slug: "royal-persian-rug",
                description: "Handwoven Persian rug with intricate patterns",
                basePrice: "1299.99",
                category: "Persian Rugs",
                size: "8x10 ft",
                color: "Red",
                stock: "5",
                sku: "RPR-8X10-RED-001"
            },
            {
                name: "Royal Persian Rug",
                slug: "royal-persian-rug",
                description: "Handwoven Persian rug with intricate patterns",
                basePrice: "1299.99",
                category: "Persian Rugs",
                size: "8x10 ft",
                color: "Blue",
                stock: "3",
                sku: "RPR-8X10-BLUE-001"
            },
            {
                name: "Modern Geometric Rug",
                slug: "modern-geometric-rug",
                description: "Contemporary geometric design rug",
                basePrice: "899.99",
                category: "Modern Rugs",
                size: "6x9 ft",
                color: "Gray",
                stock: "10",
                sku: "MGR-6X9-GRAY-001"
            },
        ];

        const csv = Papa.unparse(sampleData);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sample-products.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-6 p-8 pt-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-serif font-medium text-stone-900">Bulk Product Import</h2>
                        <p className="text-stone-500 mt-1">Upload CSV file to import multiple products and variants at once.</p>
                    </div>
                    <Button
                        variant="outline"
                        onClick={downloadSample}
                        className="border-stone-300 text-stone-700 hover:bg-stone-50"
                    >
                        <Download className="mr-2 h-4 w-4" />
                        Download Sample CSV
                    </Button>
                </div>

                <div className="space-y-6">
        
                    {/* --- CRITICAL NOTE --- */}
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <h4 className="text-amber-800 text-sm font-bold flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4" />
                        How Variants Work
                    </h4>
                    <p className="text-xs text-amber-700 leading-relaxed">
                        To add multiple sizes/colors for the same product, keep the <strong>Slug</strong> exactly the same.
                        <br/>
                        Example: Both &quot;4x6&quot; and &quot;6x9&quot; sizes of <em>Royal Rug</em> must have slug <code>royal-rug</code>.
                    </p>
                    </div>

                    {/* --- CHECKLIST --- */}
                    <div className="bg-stone-50 p-4 rounded-lg">
                        <h4 className="text-stone-900 text-xs font-bold uppercase tracking-wider mb-3">
                            Before Uploading
                        </h4>
                        <ul className="space-y-2">
                            <li className="flex items-start gap-2 text-xs text-stone-500">
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-600 mt-0.5" />
                                Ensure no duplicate SKUs exist in the CSV.
                            </li>
                            <li className="flex items-start gap-2 text-xs text-stone-500">
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-600 mt-0.5" />
                                Do not include currency symbols (₹, $) in price.
                            </li>
                            <li className="flex items-start gap-2 text-xs text-stone-500">
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-600 mt-0.5" />
                                Images must be added manually after import.
                            </li>
                        </ul>
                    </div>

                 </div>   

                {/* Upload Zone */}
                <Card className="border-stone-200 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-stone-900">Upload CSV File</CardTitle>
                        <CardDescription className="text-stone-500">
                            Drag and drop your CSV file or click to browse. File must contain: name, slug, description, basePrice, category, size, color, stock, sku.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div
                            {...getRootProps()}
                            className={`
                border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all
                ${isDragActive
                    ? 'border-stone-400 bg-stone-50'
                    : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50/50'
                }
              `}
                        >
                            <input {...getInputProps()} />
                            <Upload className="mx-auto h-12 w-12 text-stone-400 mb-4" />
                            {isDragActive ? (
                                <p className="text-stone-600 font-medium">Drop the CSV file here...</p>
                            ) : (
                                <>
                                    <p className="text-stone-900 font-medium mb-1">Drop CSV file here, or click to select</p>
                                    <p className="text-sm text-stone-500">Supports .csv files only</p>
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Data Preview */}
                {csvData.length > 0 && (
                    <Card className="border-stone-200 shadow-sm">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-stone-900 flex items-center gap-2">
                                        <FileSpreadsheet className="h-5 w-5" />
                                        Data Preview
                                    </CardTitle>
                                    <CardDescription className="text-stone-500">
                                        {csvData.length} rows ready to import
                                    </CardDescription>
                                </div>
                                <Button
                                    onClick={handleUpload}
                                    disabled={isUploading}
                                    className="bg-stone-900 hover:bg-stone-800 text-white"
                                >
                                    {isUploading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="mr-2 h-4 w-4" />
                                            Upload to Database
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {isUploading && (
                                <div className="mb-4 space-y-2">
                                    <div className="flex items-center justify-between text-sm text-stone-600">
                                        <span>Importing products...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <Progress value={uploadProgress} className="h-2" />
                                </div>
                            )}

                            <div className="rounded-md border border-stone-200 overflow-hidden">
                                <div className="max-h-96 overflow-auto">
                                    <Table>
                                        <TableHeader className="bg-stone-50 sticky top-0">
                                            <TableRow>
                                                <TableHead className="text-stone-700 font-medium">Name</TableHead>
                                                <TableHead className="text-stone-700 font-medium">Slug</TableHead>
                                                <TableHead className="text-stone-700 font-medium">Category</TableHead>
                                                <TableHead className="text-stone-700 font-medium">Size</TableHead>
                                                <TableHead className="text-stone-700 font-medium">Color</TableHead>
                                                <TableHead className="text-stone-700 font-medium">Price</TableHead>
                                                <TableHead className="text-stone-700 font-medium">Stock</TableHead>
                                                <TableHead className="text-stone-700 font-medium">SKU</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {csvData.slice(0, 50).map((row, index) => (
                                                <TableRow key={index} className="hover:bg-stone-50/50">
                                                    <TableCell className="font-medium text-stone-900">{row.name}</TableCell>
                                                    <TableCell className="text-xs text-stone-500 font-mono">{row.slug}</TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className="text-xs border-stone-300">
                                                            {row.category}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-stone-600">{row.size}</TableCell>
                                                    <TableCell className="text-stone-600">{row.color}</TableCell>
                                                    <TableCell className="text-stone-900 font-medium">${row.basePrice}</TableCell>
                                                    <TableCell className="text-center text-stone-600">{row.stock}</TableCell>
                                                    <TableCell className="text-xs text-stone-500 font-mono">{row.sku}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                                {csvData.length > 50 && (
                                    <div className="p-3 bg-stone-50 border-t border-stone-200 text-center text-sm text-stone-500">
                                        Showing first 50 of {csvData.length} rows
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Import Results */}
                {importResult && (
                    <Card className={`border-2 shadow-sm ${importResult.success ? 'border-emerald-200 bg-emerald-50/30' : 'border-amber-200 bg-amber-50/30'}`}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-stone-900">
                                {importResult.success ? (
                                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                ) : (
                                    <AlertCircle className="h-5 w-5 text-amber-600" />
                                )}
                                Import {importResult.success ? 'Successful' : 'Completed with Warnings'}
                            </CardTitle>
                            <CardDescription className="text-stone-600">
                                {importResult.message}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {importResult.stats && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="p-4 bg-white rounded-lg border border-stone-200">
                                        <p className="text-sm text-stone-500 mb-1">Products Created</p>
                                        <p className="text-2xl font-serif text-stone-900">{importResult.stats.productsCreated}</p>
                                    </div>
                                    <div className="p-4 bg-white rounded-lg border border-stone-200">
                                        <p className="text-sm text-stone-500 mb-1">Products Updated</p>
                                        <p className="text-2xl font-serif text-stone-900">{importResult.stats.productsUpdated}</p>
                                    </div>
                                    <div className="p-4 bg-white rounded-lg border border-stone-200">
                                        <p className="text-sm text-stone-500 mb-1">Variants Created</p>
                                        <p className="text-2xl font-serif text-stone-900">{importResult.stats.variantsCreated}</p>
                                    </div>
                                    <div className="p-4 bg-white rounded-lg border border-stone-200">
                                        <p className="text-sm text-stone-500 mb-1">Categories Created</p>
                                        <p className="text-2xl font-serif text-stone-900">{importResult.stats.categoriesCreated}</p>
                                    </div>
                                </div>
                            )}

                            {importResult.errors && importResult.errors.length > 0 && (
                                <div className="p-4 bg-white rounded-lg border border-amber-200">
                                    <h4 className="font-medium text-stone-900 mb-2 flex items-center gap-2">
                                        <XCircle className="h-4 w-4 text-amber-600" />
                                        Errors ({importResult.errors.length})
                                    </h4>
                                    <ul className="space-y-1 text-sm text-stone-600 max-h-48 overflow-auto">
                                        {importResult.errors.map((error, index) => (
                                            <li key={index} className="flex items-start gap-2">
                                                <span className="text-amber-600 mt-0.5">•</span>
                                                <span>{error}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
