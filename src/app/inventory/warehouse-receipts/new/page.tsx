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
import { Textarea } from '@/components/ui/textarea';

interface Warehouse {
    id: string;
    name: string;
}

type ReceiptType = 'إذن إضافة' | 'إذن صرف' | 'إذن تحويل';
type Status = 'قيد التنفيذ' | 'مكتمل';

export default function CreateWarehouseReceiptPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [type, setType] = useState<ReceiptType>('إذن إضافة');
  const [status, setStatus] = useState<Status>('قيد التنفيذ');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (user && firestore) {
      const warehousesCollection = collection(firestore, 'users', user.uid, 'warehouses');
      const unsubscribe = onSnapshot(warehousesCollection, (snapshot: QuerySnapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Warehouse[];
        setWarehouses(data);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleSave = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'يجب تسجيل الدخول لإنشاء إذن.',
      });
      return;
    }
    if (!selectedWarehouse || !date) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء اختيار مستودع وتحديد التاريخ.',
      });
      return;
    }

    setLoading(true);
    try {
      const receiptsCollection = collection(firestore, 'users', user.uid, 'warehouse-receipts');
      const warehouseName = warehouses.find(w => w.id === selectedWarehouse)?.name || '';

      await addDoc(receiptsCollection, {
        warehouseId: selectedWarehouse,
        warehouseName,
        date,
        type,
        status,
        notes,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تم إنشاء الإذن المخزني بنجاح.',
      });
      router.push('/inventory/warehouse-receipts');
    } catch (error) {
      console.error('Error adding warehouse receipt: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إنشاء الإذن المخزني.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إنشاء إذن مخزني جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإنشاء إذن مخزني جديد.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
                <Label htmlFor="type">نوع الإذن</Label>
                <Select onValueChange={(v) => setType(v as ReceiptType)} value={type}>
                <SelectTrigger>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="إذن إضافة">إذن إضافة</SelectItem>
                    <SelectItem value="إذن صرف">إذن صرف</SelectItem>
                    <SelectItem value="إذن تحويل">إذن تحويل</SelectItem>
                </SelectContent>
                </Select>
            </div>
             <div className="space-y-2">
                <Label htmlFor="date">التاريخ</Label>
                <Input
                    id="date"
                    type="date"
                    value={date?.toISOString().split('T')[0] || ''}
                    onChange={e => setDate(new Date(e.target.value))}
                />
            </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="warehouse">المستودع</Label>
            <Select onValueChange={setSelectedWarehouse} value={selectedWarehouse}>
            <SelectTrigger>
                <SelectValue placeholder="اختر مستودعًا" />
            </SelectTrigger>
            <SelectContent>
                {warehouses.map(wh => (
                    <SelectItem key={wh.id} value={wh.id}>{wh.name}</SelectItem>
                ))}
            </SelectContent>
            </Select>
        </div>
         <div className="space-y-2">
          <Label htmlFor="status">الحالة</Label>
          <Select onValueChange={(value) => setStatus(value as Status)} value={status}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="قيد التنفيذ">قيد التنفيذ</SelectItem>
                <SelectItem value="مكتمل">مكتمل</SelectItem>
              </SelectContent>
            </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">ملاحظات</Label>
          <Textarea id="notes" placeholder="أضف أي ملاحظات هنا..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </CardContent>
      <CardFooter className="flex-col sm:flex-row justify-end gap-2">
        <Button onClick={handleSave} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ'}
        </Button>
      </CardFooter>
    </Card>
  );
}
