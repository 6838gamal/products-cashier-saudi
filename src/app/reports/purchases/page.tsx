'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Download, Loader2 } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { collection, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';

interface PurchaseInvoice {
  id: string;
  supplierName: string;
  date: any;
  total: number;
  status: string;
}

export default function PurchasesReportsPage() {
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    if (user && firestore) {
      setLoading(true);
      const invoicesCollection = collection(
        firestore,
        'users',
        user.uid,
        'purchase-invoices'
      );
      const unsubscribe = onSnapshot(
        invoicesCollection,
        (snapshot: QuerySnapshot) => {
          const invoicesData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as PurchaseInvoice[];
          setInvoices(invoicesData);
          setLoading(false);
        },
        error => {
          console.error('Error fetching purchase invoices: ', error);
          setLoading(false);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleExportCSV = () => {
    const csvRows = [
      ['رقم الفاتورة', 'المورد', 'تاريخ الفاتورة', 'الحالة', 'الإجمالي'].join(','),
      ...invoices.map(inv =>
        [
          `"${inv.id}"`,
          `"${inv.supplierName}"`,
          `"${inv.date?.toDate().toLocaleDateString('ar-SA')}"`,
          `"${inv.status}"`,
          inv.total || 0,
        ].join(',')
      ),
    ];

    const csvContent =
      'data:text/csv;charset=utf-8,' + '\uFEFF' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'تقرير_المشتريات.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>تقرير المشتريات</CardTitle>
          <CardDescription>
            ملخص لجميع فواتير المشتريات المسجلة في النظام.
          </CardDescription>
        </div>
        <Button onClick={handleExportCSV} disabled={loading || invoices.length === 0}>
            <Download className="ml-2 h-4 w-4" />
            تصدير إلى CSV
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم الفاتورة</TableHead>
                <TableHead>المورد</TableHead>
                <TableHead>تاريخ الفاتورة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">الإجمالي</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center p-8">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                    <p className="mt-2">جاري تحميل تقرير المشتريات...</p>
                  </TableCell>
                </TableRow>
              ) : invoices.length > 0 ? (
                invoices.map(invoice => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.id.substring(0,7).toUpperCase()}</TableCell>
                    <TableCell>{invoice.supplierName}</TableCell>
                    <TableCell>
                      {invoice.date?.toDate().toLocaleDateString('ar-SA')}
                    </TableCell>
                    <TableCell>{invoice.status}</TableCell>
                    <TableCell className="text-right font-mono">
                      {invoice.total?.toFixed(2)} ر.س.
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center p-8 text-muted-foreground"
                  >
                    لا توجد فواتير مشتريات لعرضها.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
