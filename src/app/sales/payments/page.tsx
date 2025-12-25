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
import { useFirestore, useUser } from '@/firebase';
import { collection, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';

interface Payment {
  id: string;
  invoiceId: string;
  customerName: string;
  paymentDate: any;
  paymentMethod: string;
  amount: number;
  status: 'ناجحة' | 'قيد المعالجة' | 'فاشلة';
}

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    if (user && firestore) {
      const paymentsCollection = collection(
        firestore,
        'users',
        user.uid,
        'payments'
      );
      const unsubscribe = onSnapshot(paymentsCollection, (snapshot: QuerySnapshot) => {
        const paymentsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Payment[];
        setPayments(paymentsData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>مدفوعات العملاء</CardTitle>
        <CardDescription>
          تتبع وتسجيل المدفوعات الواردة من العملاء.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>معرف الدفع</TableHead>
                <TableHead>معرف الفاتورة</TableHead>
                <TableHead>العميل</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>طريقة الدفع</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">المبلغ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map(payment => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">{payment.id.substring(0, 7).toUpperCase()}</TableCell>
                  <TableCell>{payment.invoiceId?.substring(0, 7).toUpperCase()}</TableCell>
                  <TableCell>{payment.customerName}</TableCell>
                  <TableCell>{payment.paymentDate?.toDate().toLocaleDateString('ar-SA')}</TableCell>
                  <TableCell>{payment.paymentMethod}</TableCell>
                   <TableCell>
                    <Badge
                      variant={
                        payment.status === 'ناجحة'
                          ? 'default'
                          : payment.status === 'قيد المعالجة'
                          ? 'secondary'
                          : 'destructive'
                      }
                      className={
                          payment.status === 'ناجحة'
                            ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : payment.status === 'قيد المعالجة'
                            ? 'bg-amber-500/20 text-amber-700 hover:bg-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400'
                            : 'bg-red-500/20 text-red-700 hover:bg-red-500/30 dark:bg-red-500/10 dark:text-red-400'
                        }
                    >
                      {payment.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{payment.amount.toFixed(2)} ر.س.</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
           {payments.length === 0 && (
            <div className="text-center p-8 text-muted-foreground">
              لا توجد مدفوعات لعرضها.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
