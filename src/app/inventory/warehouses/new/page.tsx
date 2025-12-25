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
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Status = 'نشط' | 'تحت الصيانة';

export default function CreateWarehousePage() {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState<Status>('نشط');
  const [loading, setLoading] = useState(false);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  const handleSave = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'يجب عليك تسجيل الدخول لإضافة مستودع.',
      });
      return;
    }
    if (!name) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء إدخال اسم المستودع.',
      });
      return;
    }

    setLoading(true);
    try {
      const warehousesCollection = collection(firestore, 'users', user.uid, 'warehouses');
      await addDoc(warehousesCollection, {
        name,
        location,
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة المستودع الجديد بنجاح.',
      });
      router.push('/inventory/warehouses');
    } catch (error) {
      console.error('Error adding warehouse: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة المستودع.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة مستودع جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإضافة مستودع جديد.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <Label htmlFor="warehouse-name">اسم المستودع</Label>
            <Input id="warehouse-name" placeholder="مثال: المستودع الرئيسي" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
            <Label htmlFor="warehouse-location">الموقع</Label>
            <Input id="warehouse-location" placeholder="مثال: الرياض، المنطقة الصناعية" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">الحالة</Label>
          <Select onValueChange={(value) => setStatus(value as Status)} value={status}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="نشط">نشط</SelectItem>
                <SelectItem value="تحت الصيانة">تحت الصيانة</SelectItem>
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
