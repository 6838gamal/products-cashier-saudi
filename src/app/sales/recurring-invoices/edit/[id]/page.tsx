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
  collection,
  doc,
  getDoc,
  onSnapshot,
  QuerySnapshot,
  updateDoc,
} from 'firebase/firestore';
import { Loader2, Save } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Customer {
  id: string;
  customerName: string;
}

type Frequency = 'شهريًا' | 'ربع سنوي' | 'سنويًا';
type Status = 'نشط' | 'متوقف مؤقتًا';

export default function EditRecurringInvoicePage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('شهريًا');
  const [nextInvoiceDate, setNextInvoiceDate] = useState<Date | undefined>();
  const [amount, setAmount] = useState<number | ''>('');
  const [status, setStatus] = useState<Status>('نشط');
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
      const customersCollection = collection(
        firestore,
        'users',
        user.uid,
        'customers'
      );
      const unsubCustomers = onSnapshot(
        customersCollection,
        (snapshot: QuerySnapshot) => {
          const customersData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Customer[];
          setCustomers(customersData);
        }
      );

      const invoiceDocRef = doc(
        firestore,
        'users',
        user.uid,
        'recurring-invoices',
        id as string
      );
      getDoc(invoiceDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setSelectedCustomer(data.customerId);
            setFrequency(data.frequency);
            setNextInvoiceDate(data.nextInvoiceDate?.toDate());
            setAmount(data.amount);
            setStatus(data.status);
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'الفاتورة الدورية غير موجودة.',
            });
            router.push('/sales/recurring-invoices');
          }
        })
        .finally(() => setPageLoading(false));

      return () => {
        unsubCustomers();
      };
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;

    if (!selectedCustomer || !nextInvoiceDate || !amount || amount <= 0) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء جميع الحقول بمبالغ صحيحة.',
      });
      return;
    }

    setLoading(true);
    try {
      const invoiceDocRef = doc(
        firestore,
        'users',
        user.uid,
        'recurring-invoices',
        id as string
      );
      const customerName =
        customers.find(c => c.id === selectedCustomer)?.customerName || '';

      await updateDoc(invoiceDocRef, {
        customerId: selectedCustomer,
        customerName,
        frequency,
        nextInvoiceDate,
        amount: Number(amount),
        status,
      });

      toast({
        title: 'تم التحديث',
        description: 'تم تحديث الفاتورة الدورية بنجاح.',
      });
      router.push('/sales/recurring-invoices');
    } catch (error) {
      console.error('Error updating recurring invoice: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث الفاتورة الدورية.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="mr-2">جاري تحميل بيانات الفاتورة...</p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل الفاتورة الدورية</CardTitle>
        <CardDescription>
          قم بتحديث النموذج لتعديل الفاتورة المتكررة.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="customer">العميل</Label>
            <Select
              onValueChange={setSelectedCustomer}
              value={selectedCustomer}
              disabled
            >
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
            <Select
              onValueChange={v => setFrequency(v as Frequency)}
              value={frequency}
            >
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
            <Label htmlFor="next-invoice-date">تاريخ الفاتورة التالية</Label>
            <Input
              id="next-invoice-date"
              type="date"
              value={nextInvoiceDate?.toISOString().split('T')[0] || ''}
              onChange={e => setNextInvoiceDate(new Date(e.target.value))}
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
        <div className="space-y-2">
          <Label htmlFor="status">الحالة</Label>
          <Select onValueChange={v => setStatus(v as Status)} value={status}>
            <SelectTrigger>
              <SelectValue placeholder="اختر الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="نشط">نشط</SelectItem>
              <SelectItem value="متوقف مؤقتًا">متوقف مؤقتًا</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleUpdate} disabled={loading}>
          <Save className="ml-2 h-4 w-4" />
          {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </CardFooter>
    </Card>
  );
}
