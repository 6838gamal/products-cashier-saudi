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
import { Badge } from '@/components/ui/badge';

interface Customer {
  id: string;
  customerName: string;
  email: string;
  customerType: string;
  status: 'نشط' | 'غير نشط';
  createdAt: any;
}

export default function CustomerReportsPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    if (user && firestore) {
      setLoading(true);
      const customersCollection = collection(
        firestore,
        'users',
        user.uid,
        'customers'
      );
      const unsubscribe = onSnapshot(
        customersCollection,
        (snapshot: QuerySnapshot) => {
          const customersData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Customer[];
          setCustomers(customersData);
          setLoading(false);
        },
        error => {
          console.error('Error fetching customers: ', error);
          setLoading(false);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleExportCSV = () => {
    const csvRows = [
      ['معرف العميل', 'اسم العميل', 'البريد الإلكتروني', 'نوع العميل', 'الحالة', 'تاريخ الإنشاء'].join(','),
      ...customers.map(c =>
        [
          `"${c.id}"`,
          `"${c.customerName}"`,
          `"${c.email}"`,
          `"${c.customerType}"`,
          `"${c.status}"`,
          `"${c.createdAt?.toDate().toLocaleDateString('ar-SA')}"`
        ].join(',')
      ),
    ];

    const csvContent =
      'data:text/csv;charset=utf-8,' + '\uFEFF' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'تقرير_العملاء.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>تقرير العملاء</CardTitle>
          <CardDescription>
            قائمة بجميع العملاء المسجلين في النظام.
          </CardDescription>
        </div>
        <Button onClick={handleExportCSV} disabled={loading || customers.length === 0}>
          <Download className="ml-2 h-4 w-4" />
          تصدير إلى CSV
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم العميل</TableHead>
                <TableHead>البريد الإلكتروني</TableHead>
                <TableHead>نوع العميل</TableHead>
                <TableHead>تاريخ الإنشاء</TableHead>
                <TableHead>الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center p-8">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                    <p className="mt-2">جاري تحميل تقرير العملاء...</p>
                  </TableCell>
                </TableRow>
              ) : customers.length > 0 ? (
                customers.map(customer => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.customerName}</TableCell>
                    <TableCell>{customer.email}</TableCell>
                    <TableCell>{customer.customerType}</TableCell>
                    <TableCell>
                      {customer.createdAt?.toDate().toLocaleDateString('ar-SA')}
                    </TableCell>
                    <TableCell>
                       <Badge
                      variant={customer.status === 'نشط' ? 'default' : 'destructive'}
                       className={
                          customer.status === 'نشط'
                            ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30'
                            : 'bg-red-500/20 text-red-700 hover:bg-red-500/30'
                        }
                    >
                      {customer.status}
                    </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center p-8 text-muted-foreground"
                  >
                    لا يوجد عملاء لعرضهم.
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
