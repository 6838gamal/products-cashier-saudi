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
import { MoreHorizontal, PlusCircle, Printer } from 'lucide-react';
import Link from 'next/link';
import { useFirestore, useUser } from '@/firebase';
import { collection, deleteDoc, doc, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface ReceiptVoucher {
  id: string;
  date: any;
  customerName: string;
  amount: number;
  paymentMethod: string;
  status: 'محصل' | 'قيد التحصيل' | 'ملغي';
}

export default function ReceiptVouchersPage() {
  const [receiptVouchers, setReceiptVouchers] = useState<ReceiptVoucher[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const vouchersCollection = collection(firestore, 'users', user.uid, 'receipt-vouchers');
      const unsubscribe = onSnapshot(vouchersCollection, (snapshot: QuerySnapshot) => {
        const vouchersData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as ReceiptVoucher[];
        setReceiptVouchers(vouchersData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (voucherId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'receipt-vouchers', voucherId));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف سند القبض بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting receipt voucher: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف سند القبض.',
      });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-right">
          <CardTitle>سندات القبض</CardTitle>
          <CardDescription>
            إدارة وتتبع جميع سندات القبض من العملاء.
          </CardDescription>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/finance/receipt-vouchers/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إنشاء سند قبض
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم السند</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>العميل</TableHead>
                <TableHead>طريقة الدفع</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">المبلغ</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {receiptVouchers.map(voucher => (
                <TableRow key={voucher.id}>
                  <TableCell className="font-medium">{voucher.id.substring(0,7).toUpperCase()}</TableCell>
                  <TableCell>{voucher.date?.toDate().toLocaleDateString('ar-SA')}</TableCell>
                  <TableCell>{voucher.customerName}</TableCell>
                  <TableCell>{voucher.paymentMethod}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        voucher.status === 'محصل' ? 'default' : 'secondary'
                      }
                      className={
                        voucher.status === 'محصل'
                          ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30'
                          : voucher.status === 'قيد التحصيل'
                          ? 'bg-amber-500/20 text-amber-700 hover:bg-amber-500/30'
                          : 'bg-red-500/20 text-red-700 hover:bg-red-500/30'
                      }
                    >
                      {voucher.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{voucher.amount.toFixed(2)} ر.س.</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                         <DropdownMenuItem asChild>
                           <Link href={`/finance/receipt-vouchers/edit/${voucher.id}`}>عرض</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Printer className="w-4 h-4 ml-2" />
                          طباعة
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(voucher.id)}>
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
