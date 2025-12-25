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

type Status = 'نشط' | 'غير نشط';

export default function CreatePriceListPage() {
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('SAR');
  const [customerGroup, setCustomerGroup] = useState('عام');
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
        description: 'يجب تسجيل الدخول لإضافة قائمة أسعار.',
      });
      return;
    }
    if (!name) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء إدخال اسم القائمة.',
      });
      return;
    }

    setLoading(true);
    try {
      const priceListsCollection = collection(firestore, 'users', user.uid, 'price-lists');
      await addDoc(priceListsCollection, {
        name,
        currency,
        customerGroup,
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة قائمة الأسعار الجديدة بنجاح.',
      });
      router.push('/inventory/price-lists');
    } catch (error) {
      console.error('Error adding price list: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة قائمة الأسعار.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إنشاء قائمة أسعار جديدة</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإنشاء قائمة أسعار جديدة.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <Label htmlFor="list-name">اسم القائمة</Label>
            <Input id="list-name" placeholder="مثال: قائمة أسعار الجملة" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
                <Label htmlFor="currency">العملة</Label>
                <Select onValueChange={setCurrency} value={currency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SAR">ريال سعودي (SAR)</SelectItem>
                    <SelectItem value="USD">دولار أمريكي (USD)</SelectItem>
                  </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="customer-group">مجموعة العملاء</Label>
                <Input id="customer-group" placeholder="مثال: عملاء الجملة أو عام" value={customerGroup} onChange={(e) => setCustomerGroup(e.target.value)} />
            </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">الحالة</Label>
          <Select onValueChange={(value) => setStatus(value as Status)} value={status}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="نشط">نشط</SelectItem>
                <SelectItem value="غير نشط">غير نشط</SelectItem>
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
