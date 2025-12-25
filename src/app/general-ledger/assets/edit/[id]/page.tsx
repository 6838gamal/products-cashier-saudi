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
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Loader2, Save } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function EditAssetPage() {
  const [name, setName] = useState('');
  const [acquisitionDate, setAcquisitionDate] = useState<Date | undefined>();
  const [cost, setCost] = useState<number | ''>('');
  const [accumulatedDepreciation, setAccumulatedDepreciation] = useState<number | ''>('');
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
      const assetDocRef = doc(
        firestore,
        'users',
        user.uid,
        'assets',
        id as string
      );
      getDoc(assetDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setName(data.name || '');
            setAcquisitionDate(data.acquisitionDate?.toDate());
            setCost(data.cost ?? '');
            setAccumulatedDepreciation(data.accumulatedDepreciation ?? '');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على الأصل.',
            });
            router.push('/general-ledger/assets');
          }
        })
        .finally(() => setPageLoading(false));
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;
    if (!name || !acquisitionDate || cost === '' || cost <= 0) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء جميع الحقول المطلوبة بقيم صحيحة.',
      });
      return;
    }

    setLoading(true);
    try {
      const assetDocRef = doc(
        firestore,
        'users',
        user.uid,
        'assets',
        id as string
      );
      await updateDoc(assetDocRef, {
        name,
        acquisitionDate,
        cost: Number(cost),
        accumulatedDepreciation: Number(accumulatedDepreciation),
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث الأصل بنجاح.',
      });
      router.push('/general-ledger/assets');
    } catch (error) {
      console.error('Error updating asset: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث الأصل.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="mr-2">جاري تحميل بيانات الأصل...</p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل الأصل</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل بيانات الأصل.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="asset-name">اسم الأصل</Label>
          <Input
            id="asset-name"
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
              value={cost}
              onChange={e => setCost(Number(e.target.value))}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="accumulated-depreciation">
            الإهلاك المتراكم (ر.س.)
          </Label>
          <Input
            id="accumulated-depreciation"
            type="number"
            value={accumulatedDepreciation}
            onChange={e =>
              setAccumulatedDepreciation(Number(e.target.value))
            }
          />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleUpdate} disabled={loading}>
          {loading ? (
            <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="ml-2 h-4 w-4" />
          )}
          {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </CardFooter>
    </Card>
  );
}
