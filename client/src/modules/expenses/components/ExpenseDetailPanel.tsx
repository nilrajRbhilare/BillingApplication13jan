
import { X, Edit, Printer, MoreHorizontal, MessageSquare, Upload, Paperclip, Trash2, FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Expense {
  id: string;
  expenseNumber: string;
  date: string;
  expenseAccount: string;
  amount: number;
  currency: string;
  paidThrough: string;
  expenseType: string;
  sac: string;
  vendorId: string;
  vendorName: string;
  gstTreatment: string;
  sourceOfSupply: string;
  destinationOfSupply: string;
  reverseCharge: boolean;
  tax: string;
  taxAmount: number;
  amountIs: string;
  invoiceNumber: string;
  notes: string;
  customerId: string;
  customerName: string;
  reportingTags: string[];
  isBillable: boolean;
  status: string;
  attachments: string[];
}

interface ExpenseDetailPanelProps {
  expense: Expense;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ExpenseDetailPanel({ expense, onClose, onEdit, onDelete }: ExpenseDetailPanelProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="flex flex-col h-full bg-white border-l">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Expense Details</h2>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MessageSquare className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b bg-slate-50/50">
        <Button variant="ghost" size="sm" onClick={onEdit} className="h-8 text-xs font-medium gap-1.5">
          <Edit className="h-3.5 w-3.5" /> Edit
        </Button>
        <Button variant="ghost" size="sm" className="h-8 text-xs font-medium gap-1.5">
          <Printer className="h-3.5 w-3.5" /> Print
        </Button>
        <Separator orientation="vertical" className="h-4 mx-1" />
        <Button variant="ghost" size="sm" className="h-8 text-xs font-medium">
          <Paperclip className="h-3.5 w-3.5" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={onDelete} className="text-destructive">
              <Trash2 className="h-4 w-4 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-8">
          {/* Main Info */}
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Expense Amount</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-red-600">{formatCurrency(expense.amount)}</span>
                  <span className="text-sm text-slate-500">on {expense.date ? format(new Date(expense.date), 'dd/MM/yyyy') : 'N/A'}</span>
                </div>
                <p className="text-[10px] font-semibold text-slate-400 mt-1 uppercase">NON-BILLABLE</p>
              </div>

              <div>
                <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 rounded-sm px-2 py-0 h-6 text-xs font-medium">
                  {expense.expenseAccount}
                </Badge>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Paid Through</p>
                  <p className="text-sm font-medium">{expense.paidThrough}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Paid To</p>
                  <p className="text-sm font-medium text-blue-600 hover:underline cursor-pointer">{expense.vendorName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">GST Treatment</p>
                  <p className="text-sm font-medium">{expense.gstTreatment}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">SAC</p>
                  <p className="text-sm font-medium">{expense.sac || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Source of Supply</p>
                  <p className="text-sm font-medium">{expense.sourceOfSupply}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Destination of Supply</p>
                  <p className="text-sm font-medium">{expense.destinationOfSupply}</p>
                </div>
              </div>
            </div>

            {/* Receipt Upload Area */}
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-lg p-8 bg-slate-50/30">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4 shadow-sm">
                <Upload className="h-6 w-6 text-white" />
              </div>
              <p className="text-sm font-semibold text-slate-700 mb-1">Drag or Drop your Receipts</p>
              <p className="text-[10px] text-slate-400 mb-6">Maximum file size allowed is 10MB</p>
              <Button variant="outline" size="sm" className="bg-white hover:bg-slate-50 text-slate-600 gap-2 border-slate-200 shadow-sm">
                <Upload className="h-3.5 w-3.5" /> Upload your Files
              </Button>
            </div>
          </div>

          {/* Journal Section */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-2 border-b pb-2">
              <h3 className="text-sm font-bold text-slate-800">Journal</h3>
            </div>
            <p className="text-[10px] text-slate-500">Amount is displayed in your base currency <Badge className="bg-green-600 hover:bg-green-700 text-white border-0 h-4 px-1 rounded-sm text-[8px]">INR</Badge></p>
            
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">Expense</h4>
              <div className="border rounded-sm overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b">
                      <th className="text-left py-2 px-3 font-semibold text-slate-500 uppercase tracking-tighter">Account</th>
                      <th className="text-right py-2 px-3 font-semibold text-slate-500 uppercase tracking-tighter w-24">Debit</th>
                      <th className="text-right py-2 px-3 font-semibold text-slate-500 uppercase tracking-tighter w-24">Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr>
                      <td className="py-2.5 px-3 font-medium text-slate-700">{expense.paidThrough}</td>
                      <td className="py-2.5 px-3 text-right text-slate-600">0.00</td>
                      <td className="py-2.5 px-3 text-right text-slate-600">{expense.amount.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium text-slate-700">{expense.expenseAccount}</td>
                      <td className="py-2.5 px-3 text-right text-slate-600">{expense.amount.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-right text-slate-600">0.00</td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-50/50">
                    <tr className="font-bold border-t">
                      <td className="py-2 px-3"></td>
                      <td className="py-2 px-3 text-right border-t border-slate-300">{expense.amount.toFixed(2)}</td>
                      <td className="py-2 px-3 text-right border-t border-slate-300">{expense.amount.toFixed(2)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
