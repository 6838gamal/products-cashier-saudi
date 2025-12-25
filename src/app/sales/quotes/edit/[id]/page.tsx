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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PlusCircle, Save, Trash2, Loader2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useFirestore, useUser } from '@/firebase';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  QuerySnapshot,
  updateDoc,
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useRouter, useParams } from 'next/navigation';

interface Customer {
  id: string;
  customerName: string;
}

interface QuoteItem {
  id: number;
  description: string;
  quantity: number;
  price: number;
  total: number;
}

export default function EditQuotePage() {
  const [items, setItems] = useState<QuoteItem[]>([
    { id: 1, description: '', quantity: 1, price: 0, total: 0 },
  ]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [quoteDate, setQuoteDate] = useState<Date | undefined>();
  const [expiryDate, setExpiryDate] = useState<Date | undefined>();
  const [terms, setTerms] = useState('');
  const [status, setStatus] = useState<string>('');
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
      // Fetch customers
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

      // Fetch quote data
      const quoteDocRef = doc(
        firestore,
        'users',
        user.uid,
        'quotes',
        id as string
      );
      getDoc(quoteDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setSelectedCustomer(data.customerId);
            setQuoteDate(data.quoteDate?.toDate());
            setExpiryDate(data.expiryDate?.toDate());
            setItems(data.items || []);
            setTerms(data.terms || '');
            setStatus(data.status || '');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على عرض السعر.',
            });
            router.push('/sales/quotes');
          }
        })
        .finally(() => setPageLoading(false));

      return () => {
        unsubCustomers();
      };
    }
  }, [user, firestore, id, router, toast]);

  const handleAddItem = () => {
    setItems([
      ...items,
      { id: Date.now(), description: '', quantity: 1, price: 0, total: 0 },
    ]);
  };

  const handleRemoveItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleItemChange = (id: number, field: string, value: any) => {
    const newItems = items.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'quantity' || field === 'price') {
          updatedItem.total =
            (updatedItem.quantity || 0) * (updatedItem.price || 0);
        }
        return updatedItem;
      }
      return item;
    });
    setItems(newItems);
  };

  const subtotal = items.reduce((acc, item) => acc + item.total, 0);
  const tax = subtotal * 0.15;
  const total = subtotal + tax;

  const handleUpdate = async () => {
    if (!user || !firestore) return;
    if (!selectedCustomer || items.some(item => !item.description)) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء الحقول الإلزامية.',
      });
      return;
    }

    setLoading(true);
    try {
      const quoteDocRef = doc(
        firestore,
        'users',
        user.uid,
        'quotes',
        id as string
      );
      const customerName =
        customers.find(c => c.id === selectedCustomer)?.customerName || '';
      await updateDoc(quoteDocRef, {
        customerId: selectedCustomer,
        customerName,
        quoteDate: quoteDate,
        expiryDate: expiryDate,
        items,
        subtotal,
        tax,
        total,
        terms,
        status,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث عرض السعر بنجاح.',
      });
      router.push('/sales/quotes');
    } catch (error) {
      console.error('Error updating quote: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث عرض السعر.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="mr-2">جاري تحميل بيانات عرض السعر...</p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل عرض السعر</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل عرض السعر.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="customer">العميل</Label>
            <Select
              onValueChange={setSelectedCustomer}
              value={selectedCustomer}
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
            <Label htmlFor="quote-date">تاريخ عرض السعر</Label>
            <Input
              type="date"
              value={quoteDate?.toISOString().split('T')[0] || ''}
              onChange={e => setQuoteDate(new Date(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expiry-date">تاريخ الانتهاء</Label>
            <Input
              type="date"
              value={expiryDate?.toISOString().split('T')[0] || ''}
              onChange={e => setExpiryDate(new Date(e.target.value))}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40%] min-w-[200px]">الوصف</TableHead>
                <TableHead className="min-w-[100px]">الكمية</TableHead>
                <TableHead className="min-w-[120px]">السعر</TableHead>
                <TableHead className="text-right min-w-[120px]">
                  الإجمالي
                </TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map(item => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Input
                      placeholder="وصف العنصر"
                      value={item.description}
                      onChange={e =>
                        handleItemChange(item.id, 'description', e.target.value)
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      placeholder="1"
                      value={item.quantity}
                      onChange={e =>
                        handleItemChange(
                          item.id,
                          'quantity',
                          parseInt(e.target.value)
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={item.price}
                      onChange={e =>
                        handleItemChange(
                          item.id,
                          'price',
                          parseFloat(e.target.value)
                        )
                      }
                    />
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {item.total.toFixed(2)} ر.س.
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={handleAddItem}
        >
          <PlusCircle className="ml-2 h-4 w-4" />
          أضف عنصرًا
        </Button>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <Label htmlFor="terms">الشروط والأحكام</Label>
            <Textarea
              id="terms"
              placeholder="أضف الشروط والأحكام هنا."
              value={terms}
              onChange={e => setTerms(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">الحالة</Label>
              <Select onValueChange={setStatus} value={status}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="مسودة">مسودة</SelectItem>
                  <SelectItem value="مرسل">مرسل</SelectItem>
                  <SelectItem value="مقبول">مقبول</SelectItem>
                  <SelectItem value="مرفوض">مرفوض</SelectItem>
                  <SelectItem value="منتهي الصلاحية">
                    منتهي الصلاحية
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end">
              <div className="w-full max-w-sm space-y-2">
                <div className="flex justify-between">
                  <span>المجموع الفرعي</span>
                  <span>{subtotal.toFixed(2)} ر.س.</span>
                </div>
                <div className="flex justify-between">
                  <span>الضريبة (١٥٪)</span>
                  <span>{tax.toFixed(2)} ر.س.</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>الإجمالي</span>
                  <span>{total.toFixed(2)} ر.س.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex-col sm:flex-row justify-end gap-2">
        <Button onClick={handleUpdate} disabled={loading}>
          <Save className="ml-2 h-4 w-4" />
          {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </CardFooter>
    </Card>
  );
}
