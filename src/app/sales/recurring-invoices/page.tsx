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
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  QuerySnapshot,
  updateDoc,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface RecurringInvoice {
  id: string;
  customerName: string;
  frequency: 'شهريًا' | 'ربع سنوي' | 'سنويًا';
  nextInvoiceDate: any;
  amount: number;
  status: 'نشط' | 'متوقف مؤقتًا';
}

export default function RecurringInvoicesPage() {
  const [invoices, setInvoices] = useState<RecurringInvoice[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const recurringInvoicesCollection = collection(
        firestore,
        'users',
        user.uid,
        'recurring-invoices'
      );
      const unsubscribe = onSnapshot(
        recurringInvoicesCollection,
        (snapshot: QuerySnapshot) => {
          const invoicesData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as RecurringInvoice[];
          setInvoices(invoicesData);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleStatusUpdate = async (
    invoiceId: string,
    newStatus: 'نشط' | 'متوقف مؤقتًا'
  ) => {
    if (!user || !firestore) return;
    const invoiceRef = doc(
      firestore,
      'users',
      user.uid,
      'recurring-invoices',
      invoiceId
    );
    try {
      await updateDoc(invoiceRef, { status: newStatus });
      toast({
        title: 'تم التحديث',
        description: `تم تغيير حالة الفاتورة إلى ${newStatus}.`,
      });
    } catch (error) {
      console.error('Error updating status: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث الحالة.',
      });
    }
  };

  const handleDelete = async (invoiceId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(
        doc(firestore, 'users', user.uid, 'recurring-invoices', invoiceId)
      );
      toast({
        title: 'تم الإلغاء',
        description: 'تم إلغاء الفاتورة الدورية بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting invoice: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إلغاء الفاتورة.',
      });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>الفواتير الدورية</CardTitle>
          <CardDescription>
            إعداد وإدارة الفواتير المتكررة للعملاء.
          </CardDescription>
        </div>
        <Button asChild>
          <Link href="/sales/recurring-invoices/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة فاتورة دورية
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المعرف</TableHead>
                <TableHead>العميل</TableHead>
                <TableHead>التكرار</TableHead>
                <TableHead>تاريخ الفاتورة التالية</TableHead>
                <TableHead>الحالة</TableHead>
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
                  <TableCell>{invoice.customerName}</TableCell>
                  <TableCell>{invoice.frequency}</TableCell>
                  <TableCell>
                    {invoice.nextInvoiceDate?.toDate().toLocaleDateString('ar-SA')}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        invoice.status === 'نشط' ? 'default' : 'secondary'
                      }
                      className={
                        invoice.status === 'نشط'
                          ? 'bg-emerald-500/20 text-emerald-700'
                          : 'bg-amber-500/20 text-amber-700'
                      }
                    >
                      {invoice.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {invoice.amount?.toFixed(2)} ر.س.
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
                          <Link href={`/sales/recurring-invoices/edit/${invoice.id}`}>
                            تعديل
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            handleStatusUpdate(
                              invoice.id,
                              invoice.status === 'نشط'
                                ? 'متوقف مؤقتًا'
                                : 'نشط'
                            )
                          }
                        >
                          {invoice.status === 'نشط'
                            ? 'إيقاف مؤقت'
                            : 'إعادة تفعيل'}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(invoice.id)}
                        >
                          إلغاء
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
