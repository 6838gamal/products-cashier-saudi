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
import { addDoc, collection, onSnapshot, QuerySnapshot, serverTimestamp } from 'firebase/firestore';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Customer {
  id: string;
  customerName: string;
}

type VoucherStatus = 'محصل' | 'قيد التحصيل';
type PaymentMethod = 'تحويل بنكي' | 'نقداً' | 'شيك' | 'بطاقة ائتمان';

export default function CreateReceiptVoucherPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('تحويل بنكي');
  const [status, setStatus] = useState<VoucherStatus>('محصل');
  const [loading, setLoading] = useState(false);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (user && firestore) {
      const customersCollection = collection(firestore, 'users', user.uid, 'customers');
      const unsubscribe = onSnapshot(customersCollection, (snapshot: QuerySnapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Customer[];
        setCustomers(data);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleSave = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'يجب تسجيل الدخول لإنشاء سند قبض.',
      });
      return;
    }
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
      const vouchersCollection = collection(firestore, 'users', user.uid, 'receipt-vouchers');
      const customerName = customers.find(c => c.id === selectedCustomer)?.customerName || '';

      await addDoc(vouchersCollection, {
        customerId: selectedCustomer,
        customerName,
        date,
        amount: Number(amount),
        paymentMethod,
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تم إنشاء سند القبض الجديد بنجاح.',
      });
      router.push('/finance/receipt-vouchers');
    } catch (error) {
      console.error('Error adding receipt voucher: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إنشاء سند القبض.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إنشاء سند قبض جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لتسجيل سند قبض جديد من عميل.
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
            <Input id="amount" type="number" placeholder="0.00" value={amount} onChange={e => setAmount(Number(e.target.value))} />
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
              </SelectContent>
            </Select>
          </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleSave} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ'}
        </Button>
      </CardFooter>
    </Card>
  );
}
