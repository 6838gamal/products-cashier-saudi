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
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Save, Loader2 } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type Status = 'نشط' | 'تحت الصيانة';

export default function EditWarehousePage() {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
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
      const warehouseDocRef = doc(firestore, 'users', user.uid, 'warehouses', id as string);
      getDoc(warehouseDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setName(data.name || '');
            setLocation(data.location || '');
            setStatus(data.status || 'نشط');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على المستودع.',
            });
            router.push('/inventory/warehouses');
          }
        })
        .finally(() => setPageLoading(false));
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;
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
      const warehouseDocRef = doc(firestore, 'users', user.uid, 'warehouses', id as string);
      await updateDoc(warehouseDocRef, {
        name,
        location,
        status,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث بيانات المستودع بنجاح.',
      });
      router.push('/inventory/warehouses');
    } catch (error) {
      console.error('Error updating warehouse: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث المستودع.',
      });
    } finally {
      setLoading(false);
    }
  };
  
    if (pageLoading) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mr-2">جاري تحميل بيانات المستودع...</p>
        </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل المستودع</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل بيانات المستودع.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <Label htmlFor="warehouse-name">اسم المستودع</Label>
            <Input id="warehouse-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
            <Label htmlFor="warehouse-location">الموقع</Label>
            <Input id="warehouse-location" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">الحالة</Label>
          <Select onValueChange={(value) => setStatus(value as Status)} value={status}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="نشط">نشط</SelectItem>
                <SelectItem value="تحت الصيانة">تحت الصيانة</SelectItem>
              </SelectContent>
            </Select>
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
