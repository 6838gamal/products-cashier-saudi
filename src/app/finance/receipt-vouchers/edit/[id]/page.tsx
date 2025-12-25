'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFirestore, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { collection, doc, getDoc, onSnapshot, QuerySnapshot, updateDoc } from 'firebase/firestore';
import { Loader2, Save } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Customer {
  id: string;
  customerName: string;
}

type VoucherStatus = 'محصل' | 'قيد التحصيل' | 'ملغي';
type PaymentMethod = 'تحويل بنكي' | 'نقداً' | 'شيك' | 'بطاقة ائتمان';

export default function EditReceiptVoucherPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [date, setDate] = useState<Date | undefined>();
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('تحويل بنكي');
  const [status, setStatus] = useState<VoucherStatus>('محصل');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  useEffect(() => {
    if (user && firestore && id) {
      const customersCollection = collection(firestore, 'users', user.uid, 'customers');
      const unsubCustomers = onSnapshot(customersCollection, (snapshot: QuerySnapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Customer[];
        setCustomers(data);
      });

      const voucherDocRef = doc(firestore, 'users', user.uid, 'receipt-vouchers', id as string);
      getDoc(voucherDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setSelectedCustomer(data.customerId || '');
            setDate(data.date?.toDate());
            setAmount(data.amount || '');
            setPaymentMethod(data.paymentMethod || 'تحويل بنكي');
            setStatus(data.status || 'محصل');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على سند القبض.',
            });
            router.push('/finance/receipt-vouchers');
          }
        })
        .finally(() => setPageLoading(false));

        return () => unsubCustomers();
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;
    if (!selectedCustomer || !amount || amount <= 0) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء اختيار عميل وإدخال مبلغ صحيح.',
      });
      return;
    }

    setLoading(true);
    try {
      const voucherDocRef = doc(firestore, 'users', user.uid, 'receipt-vouchers', id as string);
      const customerName = customers.find(c => c.id === selectedCustomer)?.customerName || '';

      await updateDoc(voucherDocRef, {
        customerId: selectedCustomer,
        customerName,
        date,
        amount: Number(amount),
        paymentMethod,
        status,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث سند القبض بنجاح.',
      });
      router.push('/finance/receipt-vouchers');
    } catch (error) {
      console.error('Error updating receipt voucher: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث سند القبض.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mr-2">جاري تحميل البيانات...</p>
        </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل سند قبض</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل سند القبض.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="customer">العميل</Label>
            <Select onValueChange={setSelectedCustomer} value={selectedCustomer}>
              <SelectTrigger>
                <SelectValue placeholder="اختر عميلاً" />
              </SelectTrigger>
              <SelectContent>
                {customers.map(customer => (
                  <SelectItem key={customer.id} value={customer.id}>{customer.customerName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">التاريخ</Label>
            <Input id="date" type="date" value={date?.toISOString().split('T')[0] || ''} onChange={e => setDate(new Date(e.target.value))} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="amount">المبلغ</Label>
            <Input id="amount" type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="payment-method">طريقة الدفع</Label>
            <Select onValueChange={(v) => setPaymentMethod(v as PaymentMethod)} value={paymentMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="تحويل بنكي">تحويل بنكي</SelectItem>
                <SelectItem value="نقداً">نقداً</SelectItem>
                <SelectItem value="شيك">شيك</SelectItem>
                <SelectItem value="بطاقة ائتمان">بطاقة ائتمان</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="status">الحالة</Label>
            <Select onValueChange={(v) => setStatus(v as VoucherStatus)} value={status}>
              <SelectTrigger className="w-[280px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="محصل">محصل</SelectItem>
                <SelectItem value="قيد التحصيل">قيد التحصيل</SelectItem>
                 <SelectItem value="ملغي">ملغي</SelectItem>
              </SelectContent>
            </Select>
          </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleUpdate} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </CardFooter>
    </Card>
  );
}
