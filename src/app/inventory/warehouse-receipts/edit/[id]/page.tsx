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
import { useFirestore, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc, updateDoc, collection, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { Save, Loader2 } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Warehouse {
    id: string;
    name: string;
}

type ReceiptType = 'إذن إضافة' | 'إذن صرف' | 'إذن تحويل';
type Status = 'قيد التنفيذ' | 'مكتمل' | 'ملغي';

export default function EditWarehouseReceiptPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [date, setDate] = useState<Date | undefined>();
  const [type, setType] = useState<ReceiptType>('إذن إضافة');
  const [status, setStatus] = useState<Status>('قيد التنفيذ');
  const [notes, setNotes] = useState('');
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
      const warehousesCollection = collection(firestore, 'users', user.uid, 'warehouses');
      const unsubWarehouses = onSnapshot(warehousesCollection, (snapshot: QuerySnapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Warehouse[];
        setWarehouses(data);
      });

      const receiptDocRef = doc(firestore, 'users', user.uid, 'warehouse-receipts', id as string);
      getDoc(receiptDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setSelectedWarehouse(data.warehouseId || '');
            setDate(data.date?.toDate());
            setType(data.type || 'إذن إضافة');
            setStatus(data.status || 'قيد التنفيذ');
            setNotes(data.notes || '');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على الإذن المخزني.',
            });
            router.push('/inventory/warehouse-receipts');
          }
        })
        .finally(() => setPageLoading(false));

        return () => unsubWarehouses();
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;
    
    setLoading(true);
    try {
      const receiptDocRef = doc(firestore, 'users', user.uid, 'warehouse-receipts', id as string);
      const warehouseName = warehouses.find(w => w.id === selectedWarehouse)?.name || '';
      
      await updateDoc(receiptDocRef, {
        warehouseId: selectedWarehouse,
        warehouseName,
        date,
        type,
        status,
        notes,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث الإذن المخزني بنجاح.',
      });
      router.push('/inventory/warehouse-receipts');
    } catch (error) {
      console.error('Error updating warehouse receipt: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث الإذن.',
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
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل إذن مخزني</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل الإذن المخزني.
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
                <SelectItem value="ملغي">ملغي</SelectItem>
              </SelectContent>
            </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">ملاحظات</Label>
          <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </CardContent>
      <CardFooter className="flex-col sm:flex-row justify-end gap-2">
        <Button onClick={handleUpdate} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </CardFooter>
    </Card>
  );
}
