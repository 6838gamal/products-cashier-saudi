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

interface Warehouse {
    id: string;
    name: string;
}

type Status = 'مجدول' | 'قيد التنفيذ';

export default function CreateStocktakePage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [status, setStatus] = useState<Status>('مجدول');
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
        description: 'يجب تسجيل الدخول لبدء جرد.',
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
      const stocktakesCollection = collection(firestore, 'users', user.uid, 'stocktakes');
      const warehouseName = warehouses.find(w => w.id === selectedWarehouse)?.name || '';

      await addDoc(stocktakesCollection, {
        warehouseId: selectedWarehouse,
        warehouseName,
        date,
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تم جدولة عملية الجرد بنجاح.',
      });
      router.push('/inventory/stocktaking');
    } catch (error) {
      console.error('Error adding stocktake: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء بدء عملية الجرد.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>بدء جرد جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لجدولة أو بدء عملية جرد جديدة.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
                <Label htmlFor="stocktake-date">تاريخ الجرد</Label>
                <Input
                    id="stocktake-date"
                    type="date"
                    value={date?.toISOString().split('T')[0] || ''}
                    onChange={e => setDate(new Date(e.target.value))}
                />
            </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">الحالة</Label>
          <Select onValueChange={(value) => setStatus(value as Status)} value={status}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="مجدول">مجدول</SelectItem>
                <SelectItem value="قيد التنفيذ">قيد التنفيذ</SelectItem>
              </SelectContent>
            </Select>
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
