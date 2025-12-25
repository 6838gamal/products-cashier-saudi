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
import { PlusCircle, Save, Send, Trash2 } from 'lucide-react';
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

interface Supplier {
  id: string;
  name: string;
}

interface InvoiceItem {
  id: number;
  description: string;
  quantity: number;
  price: number;
  total: number;
}

export default function CreatePurchaseInvoicePage() {
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: 1, description: '', quantity: 1, price: 0, total: 0 },
  ]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [invoiceDate, setInvoiceDate] = useState<Date | undefined>(new Date());
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (user && firestore) {
      const suppliersCollection = collection(
        firestore,
        'users',
        user.uid,
        'suppliers'
      );
      const unsubscribe = onSnapshot(
        suppliersCollection,
        (snapshot: QuerySnapshot) => {
          const suppliersData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Supplier[];
          setSuppliers(suppliersData);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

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

  const handleSave = async (status: 'مسودة' | 'مستحقة') => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'يجب عليك تسجيل الدخول لإنشاء فاتورة.',
      });
      return;
    }
    if (!selectedSupplier || items.some(item => !item.description || item.price <= 0)) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء اختيار مورد وملء جميع بنود الفاتورة بأسعار صحيحة.',
      });
      return;
    }

    setLoading(true);
    try {
      const invoicesCollection = collection(
        firestore,
        'users',
        user.uid,
        'purchase-invoices'
      );
      const supplierName =
        suppliers.find(c => c.id === selectedSupplier)?.name || '';
      await addDoc(invoicesCollection, {
        supplierId: selectedSupplier,
        supplierName,
        date: invoiceDate,
        dueDate: dueDate,
        items,
        subtotal,
        tax,
        total,
        notes,
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: `تم حفظ فاتورة الشراء كـ ${status} بنجاح.`,
      });
      router.push('/purchases/invoices');
    } catch (error) {
      console.error('Error adding purchase invoice: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حفظ فاتورة الشراء.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
          <CardTitle>إنشاء فاتورة شراء جديدة</CardTitle>
          <CardDescription>
            املأ النموذج أدناه لتسجيل فاتورة من مورد.
          </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="supplier">المورد</Label>
            <Select
              onValueChange={setSelectedSupplier}
              value={selectedSupplier}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر موردًا" />
              </SelectTrigger>
              <SelectContent>
                {suppliers.map(supplier => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="invoice-date">تاريخ الفاتورة</Label>
            <Input
              type="date"
              value={invoiceDate?.toISOString().split('T')[0] || ''}
              onChange={e => setInvoiceDate(new Date(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="due-date">تاريخ الاستحقاق</Label>
            <Input
              type="date"
              value={dueDate?.toISOString().split('T')[0] || ''}
              onChange={e => setDueDate(new Date(e.target.value))}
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
                      placeholder="وصف الصنف أو الخدمة"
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
          أضف بندًا
        </Button>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <Label htmlFor="notes">ملاحظات</Label>
            <Textarea
              id="notes"
              placeholder="أضف أي ملاحظات إضافية هنا."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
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
      </CardContent>
      <CardFooter className="flex-col sm:flex-row justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => handleSave('مسودة')}
          disabled={loading}
          className="w-full sm:w-auto"
        >
          <Save className="ml-2 h-4 w-4" /> حفظ كمسودة
        </Button>
        <Button onClick={() => handleSave('مستحقة')} disabled={loading} className="w-full sm:w-auto">
          <Send className="ml-2 h-4 w-4" /> حفظ وإرسال
        </Button>
      </CardFooter>
    </Card>
  );
}
