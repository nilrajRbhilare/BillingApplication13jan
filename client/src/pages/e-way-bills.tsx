import { useState, useEffect } from "react";
import { usePagination } from "@/hooks/use-pagination";
import { TablePagination } from "@/components/table-pagination";
import { TransporterSelect } from "@/components/transporter-select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
    Plus,
    X,
    ChevronDown,
    Search,
    ChevronsUpDown,
    Check,
} from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import EWayBillDetailPanel from "@/modules/e-way-bills/components/EWayBillDetailPanel";

interface EWayBillListItem {
    id: string;
    ewayBillNumber: string;
    documentType: string;
    documentNumber: string;
    customerName: string;
    customerGstin: string;
    customerId: string;
    date: string;
    expiryDate: string;
    total: number;
    status: string;
    transactionType: string;
}

interface EWayBillDetail extends EWayBillListItem {
    transactionSubType: string;
    dispatchFrom: any;
    billFrom: any;
    billTo: any;
    shipTo: any;
    placeOfDelivery: string;
    transporter: string;
    distance: number;
    modeOfTransportation: string;
    vehicleType: string;
    vehicleNo: string;
    transporterDocNo: string;
    transporterDocDate: string;
    items: any[];
}

interface Customer {
    id: string;
    displayName: string;
    billingAddress?: any;
    shippingAddress?: any;
}

const formatCurrency = (amount: any) => {
    if (!amount || isNaN(Number(amount))) return '₹0.00';
    return `₹${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
        case 'GENERATED': return 'bg-green-100 text-green-700 border-green-200';
        case 'NOT_GENERATED': return 'bg-amber-100 text-amber-700 border-amber-200';
        case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200';
        default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
};

const documentTypes = [
    { value: 'credit_notes', label: 'Credit Notes' },
    { value: 'invoices', label: 'Invoices' },
    { value: 'delivery_challans', label: 'Delivery Challans' },
    { value: 'sales_orders', label: 'Sales Orders' },
];

const transactionSubTypes = [
    { value: 'sales_return', label: 'Sales Return' },
    { value: 'supply', label: 'Supply' },
    { value: 'export', label: 'Export' },
    { value: 'job_work', label: 'Job Work' },
];

const transactionTypes = [
    { value: 'regular', label: 'Regular' },
    { value: 'bill_to_ship_to', label: 'Bill To - Ship To' },
    { value: 'bill_from_dispatch_from', label: 'Bill From - Dispatch From' },
    { value: 'combination', label: 'Combination of 2 and 3' },
];

const INDIAN_STATES_WITH_CODES = [
    { code: "MH", name: "Maharashtra" },
    { code: "DL", name: "Delhi" },
    { code: "KA", name: "Karnataka" },
];

export default function EWayBills() {
    const { toast } = useToast();
    const [ewayBills, setEwayBills] = useState<EWayBillListItem[]>([]);
    const [selectedBill, setSelectedBill] = useState<EWayBillDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [billToDelete, setBillToDelete] = useState<string | null>(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [creditNotes, setCreditNotes] = useState<any[]>([]);
    const [invoices, setInvoices] = useState<any[]>([]);
    const [deliveryChallans, setDeliveryChallans] = useState<any[]>([]);
    const [salesOrders, setSalesOrders] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        documentType: 'invoices',
        transactionSubType: 'supply',
        customerId: '',
        customerName: '',
        documentNumber: '',
        documentId: '',
        date: new Date().toISOString().split('T')[0],
        transactionType: 'regular',
        placeOfDelivery: '',
        transporter: '',
        distance: 0,
        modeOfTransportation: 'road',
        vehicleType: 'regular',
        vehicleNo: '',
        transporterDocNo: '',
        transporterDocDate: '',
        total: 0,
    });

    const [addressData, setAddressData] = useState({
        dispatchFrom: { street: '', city: '', state: '', country: 'India', pincode: '' },
        billFrom: { street: '', city: '', state: '', country: 'India', pincode: '' },
        billTo: { street: '', city: '', state: '', country: 'India', pincode: '' },
        shipTo: { street: '', city: '', state: '', country: 'India', pincode: '' },
    });

    useEffect(() => {
        fetchEWayBills();
        fetchCustomers();
        fetchDocuments();
    }, []);

    const fetchEWayBills = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/eway-bills');
            if (response.ok) {
                const data = await response.json();
                setEwayBills(data.data || []);
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        const response = await fetch('/api/customers');
        if (response.ok) {
            const data = await response.json();
            setCustomers(data.data || []);
        }
    };

    const fetchDocuments = async () => {
        try {
            const [cn, inv, dc, so] = await Promise.all([
                fetch('/api/credit-notes').then(r => r.json()),
                fetch('/api/invoices').then(r => r.json()),
                fetch('/api/delivery-challans').then(r => r.json()),
                fetch('/api/sales-orders').then(r => r.json())
            ]);
            setCreditNotes(cn.data || []);
            setInvoices(inv.data || []);
            setDeliveryChallans(dc.data || []);
            setSalesOrders(so.data || []);
        } catch (e) {
            console.error("Error fetching docs", e);
        }
    };

    const fetchEWayBillDetail = async (id: string) => {
        try {
            const response = await fetch(`/api/eway-bills/${id}`);
            if (response.ok) {
                const data = await response.json();
                setSelectedBill(data.data);
            }
        } catch (error) {
            console.error('Error fetching bill details:', error);
        }
    };

    const handleCustomerSelect = (customer: Customer) => {
        setFormData(prev => ({
            ...prev,
            customerId: customer.id,
            customerName: customer.displayName,
            documentId: '',
            documentNumber: '',
            total: 0
        }));
        if (customer.billingAddress) {
            setAddressData(prev => ({
                ...prev,
                billTo: { ...prev.billTo, ...customer.billingAddress }
            }));
        }
    };

    const handleDocumentSelect = (doc: any) => {
        setFormData(prev => ({
            ...prev,
            documentId: doc.id,
            documentNumber: doc.invoiceNumber || doc.challanNumber || doc.creditNoteNumber || doc.salesOrderNumber || '',
            total: doc.total || 0
        }));
    };

    const getDocumentOptions = () => {
        if (!formData.customerId) return [];
        switch (formData.documentType) {
            case 'credit_notes': return creditNotes.filter(cn => cn.customerId === formData.customerId).map(doc => ({ ...doc, number: doc.creditNoteNumber }));
            case 'invoices': return invoices.filter(inv => inv.customerId === formData.customerId).map(doc => ({ ...doc, number: doc.invoiceNumber }));
            case 'delivery_challans': return deliveryChallans.filter(dc => dc.customerId === formData.customerId).map(doc => ({ ...doc, number: doc.challanNumber }));
            case 'sales_orders': return salesOrders.filter(so => so.customerId === formData.customerId).map(doc => ({ ...doc, number: doc.salesOrderNumber }));
            default: return [];
        }
    };

    const handleAddressChange = (type: string, field: string, value: string) => {
        setAddressData(prev => ({
            ...prev,
            [type]: { ...prev[type as keyof typeof prev], [field]: value }
        }));
    };

    const handleSubmit = async () => {
        try {
            const method = selectedBill ? 'PUT' : 'POST';
            const url = selectedBill ? `/api/eway-bills/${selectedBill.id}` : '/api/eway-bills';
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, ...addressData })
            });
            if (response.ok) {
                toast({ title: "Success", description: "e-Way Bill saved successfully" });
                setShowCreateForm(false);
                fetchEWayBills();
            }
        } catch (error) {
            toast({ title: "Error", description: "Failed to save e-Way Bill", variant: "destructive" });
        }
    };

    const handleDeleteBill = async () => {
        if (!billToDelete) return;
        try {
            const response = await fetch(`/api/eway-bills/${billToDelete}`, { method: 'DELETE' });
            if (response.ok) {
                toast({ title: "Success", description: "e-Way Bill deleted successfully" });
                setDeleteDialogOpen(false);
                setSelectedBill(null);
                fetchEWayBills();
            }
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete e-Way Bill", variant: "destructive" });
        }
    };

    const { currentPage, totalPages, totalItems, itemsPerPage, paginatedItems, goToPage } = usePagination(ewayBills, 10);

    return (
        <div className="flex h-[calc(100vh-80px)] animate-in fade-in duration-300">
            <ResizablePanelGroup direction="horizontal" className="h-full w-full" autoSaveId="eway-bills-layout">
                <ResizablePanel
                    defaultSize={selectedBill ? 25 : 100}
                    minSize={20}
                    className="flex flex-col overflow-hidden bg-white border-r border-slate-200"
                >
                    <div className="flex-1 flex flex-col h-full overflow-hidden">
                        <div className="flex items-center justify-between gap-4 p-4 border-b border-border/60 bg-white sticky top-0 z-10">
                            <h2 className="text-lg font-semibold px-2">All e-Way Bills</h2>
                            <Button className="gap-1 bg-indigo-600 hover:bg-indigo-700" onClick={() => setShowCreateForm(true)}>
                                <Plus className="h-4 w-4" /> New
                            </Button>
                        </div>

                        <div className="flex items-center gap-2 px-4 py-2 border-b border-border/40">
                            <div className="relative flex-1 max-sm">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="Search e-Way Bills..." className="pl-8 h-9" />
                            </div>
                        </div>

                        <div className="flex-1 overflow-hidden">
                            <ScrollArea className="h-full">
                                <table className="w-full">
                                    <thead className="bg-slate-50/50 sticky top-0 z-10 border-b border-slate-100">
                                        <tr className="text-left text-[11px] uppercase text-slate-500 font-bold tracking-wider">
                                            {selectedBill ? (
                                                <th className="px-4 py-3">All e-Way Bills <ChevronDown className="inline h-3 w-3 ml-1" /></th>
                                            ) : (
                                                <>
                                                    <th className="p-3 w-10"><Checkbox /></th>
                                                    <th className="p-3">e-Way Bill No</th>
                                                    <th className="p-3">Date</th>
                                                    <th className="p-3">Customer</th>
                                                    <th className="p-3">Doc No</th>
                                                    <th className="p-3">Status</th>
                                                    <th className="p-3 text-right">Amount</th>
                                                </>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedItems.map((bill) => (
                                            <tr
                                                key={bill.id}
                                                className={`border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer ${selectedBill?.id === bill.id ? 'bg-[#F3F4FB]' : ''}`}
                                                onClick={() => fetchEWayBillDetail(bill.id)}
                                            >
                                                {selectedBill ? (
                                                    <td className="p-3">
                                                        <div className="flex items-center justify-between w-full">
                                                            <div className="flex items-center gap-3">
                                                                <Checkbox className="rounded-[4px] border-slate-300" onClick={(e) => e.stopPropagation()} />
                                                                <div className="flex flex-col gap-0.5">
                                                                    <span className="text-[14px] font-semibold text-[#334155] leading-tight">
                                                                        {bill.ewayBillNumber || 'Not Generated'}
                                                                    </span>
                                                                    <div className="flex items-center gap-1.5 text-[12px] text-slate-500 font-medium">
                                                                        <span>{formatDate(bill.date)}</span>
                                                                        <span className="text-slate-300">•</span>
                                                                        <span>{bill.customerName}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <span className="text-[14px] font-semibold text-[#1e293b]">
                                                                {formatCurrency(bill.total)}
                                                            </span>
                                                        </div>
                                                    </td>
                                                ) : (
                                                    <>
                                                        <td className="p-3" onClick={(e) => e.stopPropagation()}><Checkbox /></td>
                                                        <td className="p-3 text-sm font-medium">{bill.ewayBillNumber || '-'}</td>
                                                        <td className="p-3 text-sm">{formatDate(bill.date)}</td>
                                                        <td className="p-3 text-sm">{bill.customerName}</td>
                                                        <td className="p-3 text-sm">{bill.documentNumber}</td>
                                                        <td className="p-3">
                                                            <Badge className={cn("text-[10px] h-5", getStatusColor(bill.status))}>
                                                                {bill.status}
                                                            </Badge>
                                                        </td>
                                                        <td className="p-3 text-sm text-right font-semibold">
                                                            {formatCurrency(bill.total)}
                                                        </td>
                                                    </>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </ScrollArea>
                            {ewayBills.length > 0 && (
                                <TablePagination
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    totalItems={totalItems}
                                    itemsPerPage={itemsPerPage}
                                    onPageChange={goToPage}
                                />
                            )}
                        </div>
                    </div>
                </ResizablePanel>

                {selectedBill && (
                    <>
                        <ResizableHandle withHandle className="w-[1px] bg-slate-200 hover:bg-blue-400 transition-colors" />
                        <ResizablePanel defaultSize={75} minSize={40} className="bg-white">
                            <EWayBillDetailPanel
                                ewayBill={selectedBill as any}
                                onClose={() => setSelectedBill(null)}
                                onEdit={() => setShowCreateForm(true)}
                                onDelete={() => { setBillToDelete(selectedBill.id); setDeleteDialogOpen(true); }}
                            />
                        </ResizablePanel>
                    </>
                )}
            </ResizablePanelGroup>

            <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
                <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col p-0 shadow-2xl">
                    <div className="p-4 border-b flex items-center justify-between bg-muted/20">
                        <DialogTitle className="text-xl font-bold">New e-Way Bill</DialogTitle>
                        <Button variant="ghost" size="icon" onClick={() => setShowCreateForm(false)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                    <ScrollArea className="flex-1 p-6">
                        <div className="space-y-8">
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="space-y-2">
                                    <Label>Document Type</Label>
                                    <Select value={formData.documentType} onValueChange={(val) => setFormData(prev => ({ ...prev, documentType: val }))}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {documentTypes.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Customer Name</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant="outline" className="w-full justify-between">
                                                {formData.customerName || "Select customer..."}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-full p-0">
                                            <Command>
                                                <CommandInput placeholder="Search customer..." />
                                                <CommandList>
                                                    <CommandEmpty>No customer found.</CommandEmpty>
                                                    <CommandGroup>
                                                        {customers.map((c) => (
                                                            <CommandItem key={c.id} onSelect={() => handleCustomerSelect(c)}>
                                                                <Check className={cn("mr-2 h-4 w-4", formData.customerId === c.id ? "opacity-100" : "opacity-0")} />
                                                                {c.displayName}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                                <div className="space-y-2">
                                    <Label>Document Number</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant="outline" className="w-full justify-between" disabled={!formData.customerId}>
                                                {formData.documentNumber || "Select document..."}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-full p-0">
                                            <Command>
                                                <CommandInput placeholder="Search document..." />
                                                <CommandList>
                                                    <CommandEmpty>No document found.</CommandEmpty>
                                                    <CommandGroup>
                                                        {getDocumentOptions().map((doc: any) => (
                                                            <CommandItem key={doc.id} onSelect={() => handleDocumentSelect(doc)}>
                                                                <Check className={cn("mr-2 h-4 w-4", formData.documentId === doc.id ? "opacity-100" : "opacity-0")} />
                                                                {doc.number} ({formatCurrency(doc.total)})
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>
                        </div>
                    </ScrollArea>
                    <div className="p-4 border-t bg-muted/20 flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setShowCreateForm(false)}>Cancel</Button>
                        <Button onClick={handleSubmit} className="px-8 bg-indigo-600 hover:bg-indigo-700">Save</Button>
                    </div>
                </DialogContent>
            </Dialog>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete e-Way Bill</AlertDialogTitle>
                        <AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteBill} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
