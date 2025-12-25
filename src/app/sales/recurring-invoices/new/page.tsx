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
import {
  addDoc,
  collection,
  onSnapshot,
  QuerySnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Customer {
  id: string;
  customerName: string;
}

type Frequency = 'شهريًا' | 'ربع سنوي' | 'سنويًا';

export default function CreateRecurringInvoicePage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('شهريًا');
  const [startDate, setStartDate] = useState<Date | undefined>(new Date());
  const [amount, setAmount] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (user && firestore) {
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
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleSave = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'يجب تسجيل الدخول لإضافة فاتورة دورية.',
      });
      return;
    }
    if (!selectedCustomer || !startDate || !amount || amount <= 0) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء جميع الحقول بمبالغ صحيحة.',
      });
      return;
    }

    setLoading(true);
    try {
      const recurringInvoicesCollection = collection(
        firestore,
        'users',
        user.uid,
        'recurring-invoices'
      );
      const customerName =
        customers.find(c => c.id === selectedCustomer)?.customerName || '';

      await addDoc(recurringInvoicesCollection, {
        customerId: selectedCustomer,
        customerName,
        frequency,
        startDate,
        nextInvoiceDate: startDate, // The first invoice is on the start date
        amount: Number(amount),
        status: 'نشط',
        createdAt: serverTimestamp(),
      });

      toast({
        title: 'تم الحفظ',
        description: 'تم إنشاء الفاتورة الدورية بنجاح.',
      });
      router.push('/sales/recurring-invoices');
    } catch (error) {
      console.error('Error adding recurring invoice: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حفظ الفاتورة الدورية.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة فاتورة دورية جديدة</CardTitle>
        <CardDescription>
          املأ النموذج لإعداد فاتورة متكررة لعميل.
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
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.customerName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="frequency">التكرار</Label>
            <Select onValueChange={(v) => setFrequency(v as Frequency)} value={frequency}>
              <SelectTrigger>
                <SelectValue placeholder="اختر تكرار الفاتورة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="شهريًا">شهريًا</SelectItem>
                <SelectItem value="ربع سنوي">ربع سنوي</SelectItem>
                <SelectItem value="سنويًا">سنويًا</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="start-date">تاريخ البدء / أول فاتورة</Label>
            <Input
              id="start-date"
              type="date"
              value={startDate?.toISOString().split('T')[0] || ''}
              onChange={e => setStartDate(new Date(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">المبلغ (ر.س.)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(Number(e.target.value))}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleSave} disabled={loading}>
          <Save className="ml-2 h-4 w-4" />
          {loading ? 'جاري الحفظ...' : 'حفظ الفاتورة الدورية'}
        </Button>
      </CardFooter>
    </Card>
  );
}
