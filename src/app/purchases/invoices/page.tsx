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
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { useFirestore, useUser } from '@/firebase';
import { collection, deleteDoc, doc, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface PurchaseInvoice {
  id: string;
  supplierName: string;
  date: any;
  total: number;
  status: 'مدفوعة' | 'مستحقة' | 'متأخرة' | 'مسودة';
}

export default function PurchaseInvoicesPage() {
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const invoicesCollection = collection(firestore, 'users', user.uid, 'purchase-invoices');
      const unsubscribe = onSnapshot(invoicesCollection, (snapshot: QuerySnapshot) => {
        const invoicesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as PurchaseInvoice[];
        setInvoices(invoicesData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (invoiceId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'purchase-invoices', invoiceId));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف فاتورة الشراء بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting purchase invoice: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف فاتورة الشراء.',
      });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-right">
          <CardTitle>فواتير الشراء</CardTitle>
          <CardDescription>
            إدارة فواتير الموردين والمدفوعات الخاصة بهم.
          </CardDescription>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/purchases/invoices/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة فاتورة شراء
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
                <TableHead>المورد</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead className="text-right">المبلغ</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map(invoice => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.id.substring(0,7).toUpperCase()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        invoice.status === 'مدفوعة'
                          ? 'default'
                          : invoice.status === 'مستحقة'
                          ? 'secondary'
                          : 'destructive'
                      }
                      className={
                        invoice.status === 'مدفوعة'
                          ? 'bg-emerald-500/20 text-emerald-700'
                          : invoice.status === 'مستحقة'
                          ? 'bg-amber-500/20 text-amber-700'
                          : 'bg-red-500/20 text-red-700'
                      }
                    >
                      {invoice.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{invoice.supplierName}</TableCell>
                  <TableCell>{invoice.date?.toDate().toLocaleDateString('ar-SA')}</TableCell>
                  <TableCell className="text-right">{invoice.total?.toFixed(2)} ر.س.</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/purchases/invoices/edit/${invoice.id}`}>تعديل</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>تسجيل دفعة</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(invoice.id)}>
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
  );
}
