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
import { useFirestore, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Save, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function CreateAssetPage() {
  const [name, setName] = useState('');
  const [acquisitionDate, setAcquisitionDate] = useState<Date | undefined>(
    new Date()
  );
  const [cost, setCost] = useState<number | ''>('');
  const [accumulatedDepreciation, setAccumulatedDepreciation] = useState<number | ''>(0);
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
        description: 'يجب تسجيل الدخول لإضافة أصل.',
      });
      return;
    }
    if (!name || !acquisitionDate || cost === '' || cost <= 0) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء اسم الأصل وتاريخ الاقتناء وتكلفة صحيحة.',
      });
      return;
    }

    setLoading(true);
    try {
      const assetsCollection = collection(
        firestore,
        'users',
        user.uid,
        'assets'
      );
      await addDoc(assetsCollection, {
        name,
        acquisitionDate,
        cost: Number(cost),
        accumulatedDepreciation: Number(accumulatedDepreciation),
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة الأصل الجديد بنجاح.',
      });
      router.push('/general-ledger/assets');
    } catch (error) {
      console.error('Error adding asset: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة الأصل.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة أصل جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإضافة أصل جديد إلى سجل الأصول.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="asset-name">اسم الأصل</Label>
          <Input
            id="asset-name"
            placeholder="مثال: سيارة توصيل"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="acquisition-date">تاريخ الاقتناء</Label>
            <Input
              id="acquisition-date"
              type="date"
              value={acquisitionDate?.toISOString().split('T')[0] || ''}
              onChange={e => setAcquisitionDate(new Date(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cost">التكلفة (ر.س.)</Label>
            <Input
              id="cost"
              type="number"
              placeholder="0.00"
              value={cost}
              onChange={e => setCost(Number(e.target.value))}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="accumulated-depreciation">
            الإهلاك المتراكم الافتتاحي (ر.س.)
          </Label>
          <Input
            id="accumulated-depreciation"
            type="number"
            placeholder="0.00"
            value={accumulatedDepreciation}
            onChange={e =>
              setAccumulatedDepreciation(Number(e.target.value))
            }
          />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleSave} disabled={loading}>
          {loading ? (
            <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="ml-2 h-4 w-4" />
          )}
          {loading ? 'جاري الحفظ...' : 'حفظ الأصل'}
        </Button>
      </CardFooter>
    </Card>
  );
}
