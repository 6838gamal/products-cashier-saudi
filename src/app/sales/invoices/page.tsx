'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MoreHorizontal, PlusCircle, QrCode } from 'lucide-react';
import Link from 'next/link';
import { useFirestore, useUser } from '@/firebase';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  QuerySnapshot,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import QRCode from "react-qr-code";

interface Invoice {
  id: string;
  customerName: string;
  invoiceDate: any;
  total: number;
  status: 'مدفوعة' | 'قيد الانتظار' | 'متأخرة' | 'مسودة';
}

export default function ManageInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const invoicesCollection = collection(
        firestore,
        'users',
        user.uid,
        'invoices'
      );
      const unsubscribe = onSnapshot(
        invoicesCollection,
        (snapshot: QuerySnapshot) => {
          const invoicesData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Invoice[];
          setInvoices(invoicesData);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (invoiceId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(
        doc(firestore, 'users', user.uid, 'invoices', invoiceId)
      );
      toast({
        title: 'تم الحذف',
        description: 'تم حذف الفاتورة بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting invoice: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف الفاتورة.',
      });
    }
  };

  return (
    <>
      <Dialog onOpenChange={(open) => !open && setSelectedInvoiceId(null)}>
        <Card>
          <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-right">
              <CardTitle>إدارة الفواتير</CardTitle>
              <CardDescription>
                عرض وإدارة جميع فواتير المبيعات الخاصة بك من هنا.
              </CardDescription>
            </div>
            <Button asChild className="w-full sm:w-auto">
              <Link href="/sales/invoices/new">
                <PlusCircle className="ml-2 h-4 w-4" />
                إنشاء فاتورة
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الفاتورة</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead className="text-right">المبلغ</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map(invoice => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">
                        {invoice.id.substring(0, 7).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            invoice.status === 'مدفوعة'
                              ? 'default'
                              : invoice.status === 'قيد الانتظار'
                              ? 'secondary'
                              : invoice.status === 'متأخرة'
                              ? 'destructive'
                              : 'outline'
                          }
                          className={
                            invoice.status === 'مدفوعة'
                              ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400'
                              : invoice.status === 'قيد الانتظار'
                              ? 'bg-amber-500/20 text-amber-700 hover:bg-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400'
                              : invoice.status === 'متأخرة'
                              ? 'bg-red-500/20 text-red-700 hover:bg-red-500/30 dark:bg-red-500/10 dark:text-red-400'
                              : ''
                          }
                        >
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{invoice.customerName}</TableCell>
                      <TableCell>
                        {invoice.invoiceDate?.toDate().toLocaleDateString('ar-SA')}
                      </TableCell>
                      <TableCell className="text-right">
                        {invoice.total.toFixed(2)} ر.س.
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/sales/invoices/edit/${invoice.id}`}>
                                تعديل
                              </Link>
                            </DropdownMenuItem>
                             <DialogTrigger asChild>
                               <DropdownMenuItem onSelect={() => setSelectedInvoiceId(invoice.id)}>
                                 <QrCode className="ml-2 h-4 w-4" />
                                 عرض الباركود
                               </DropdownMenuItem>
                             </DialogTrigger>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleDelete(invoice.id)}
                            >
                              حذف
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        {selectedInvoiceId && (
            <DialogContent>
            <DialogHeader>
                <DialogTitle>باركود الفاتورة ({selectedInvoiceId.substring(0, 7).toUpperCase()})</DialogTitle>
            </DialogHeader>
            <div className="flex items-center justify-center p-4">
                <div className="bg-white p-4 rounded-lg">
                    <QRCode
                        size={256}
                        value={selectedInvoiceId}
                    />
                </div>
            </div>
            </DialogContent>
        )}
      </Dialog>
    </>
  );
}
