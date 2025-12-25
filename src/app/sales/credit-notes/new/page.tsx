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
import { Textarea } from '@/components/ui/textarea';
import { Save } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useFirestore, useUser } from '@/firebase';
import {
  addDoc,
  collection,
  onSnapshot,
  QuerySnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface Customer {
  id: string;
  customerName: string;
}

interface Invoice {
    id: string;
}


export default function CreateCreditNotePage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState('');
  const [creditNoteDate, setCreditNoteDate] = useState<Date | undefined>(new Date());
  const [amount, setAmount] = useState<number>(0);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (user && firestore) {
      const customersCollection = collection(firestore, 'users', user.uid, 'customers');
      const unsubCustomers = onSnapshot(customersCollection, (snapshot: QuerySnapshot) => {
        const customersData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Customer[];
        setCustomers(customersData);
      });

      const invoicesCollection = collection(firestore, 'users', user.uid, 'invoices');
      const unsubInvoices = onSnapshot(invoicesCollection, (snapshot: QuerySnapshot) => {
        const invoicesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Invoice[];
        setInvoices(invoicesData);
      });
      
      return () => {
        unsubCustomers();
        unsubInvoices();
      };
    }
  }, [firestore, user]);

  const handleSave = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'يجب عليك تسجيل الدخول لإضافة إشعار دائن.',
      });
      return;
    }
    if (!selectedCustomer || !selectedInvoice || amount <= 0) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء الحقول الإلزامية والتأكد من أن المبلغ أكبر من صفر.',
      });
      return;
    }

    setLoading(true);
    try {
      const creditNotesCollection = collection(firestore, 'users', user.uid, 'credit-notes');
      const customerName = customers.find(c => c.id === selectedCustomer)?.customerName || '';
      
      await addDoc(creditNotesCollection, {
        customerId: selectedCustomer,
        customerName,
        originalInvoiceId: selectedInvoice,
        creditNoteDate: creditNoteDate,
        amount,
        reason,
        status: 'مفتوح',
        createdAt: serverTimestamp(),
      });

      toast({
        title: 'تم الحفظ',
        description: 'تم إنشاء الإشعار الدائن بنجاح.',
      });
      router.push('/sales/credit-notes');
    } catch (error) {
      console.error('Error adding credit note: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حفظ الإشعار الدائن.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إنشاء إشعار دائن جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإنشاء إشعار دائن لعميل.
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
            <Label htmlFor="invoice">الفاتورة الأصلية</Label>
             <Select onValueChange={setSelectedInvoice} value={selectedInvoice}>
              <SelectTrigger>
                <SelectValue placeholder="اختر فاتورة" />
              </SelectTrigger>
              <SelectContent>
                {invoices.filter(inv => inv.id).map(invoice => (
                  <SelectItem key={invoice.id} value={invoice.id}>
                    {invoice.id.substring(0,7).toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
           <div className="space-y-2">
            <Label htmlFor="credit-note-date">تاريخ الإشعار</Label>
            <Input
              id="credit-note-date"
              type="date"
              value={creditNoteDate?.toISOString().split('T')[0] || ''}
              onChange={e => setCreditNoteDate(new Date(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">المبلغ</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(parseFloat(e.target.value))}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reason">السبب</Label>
          <Textarea
            id="reason"
            placeholder="اذكر سبب إصدار الإشعار الدائن (مثال: إرجاع بضاعة تالفة)"
            value={reason}
            onChange={e => setReason(e.target.value)}
          />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleSave} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ الإشعار'}
        </Button>
      </CardFooter>
    </Card>
  );
}
