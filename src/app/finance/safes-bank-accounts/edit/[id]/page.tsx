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
import { Loader2, Save } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type AccountType = 'خزينة' | 'حساب بنكي';
type Status = 'نشط' | 'غير نشط';

export default function EditFinancialAccountPage() {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('خزينة');
  const [currency, setCurrency] = useState('SAR');
  const [balance, setBalance] = useState<number | ''>(0);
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
      const accountDocRef = doc(firestore, 'users', user.uid, 'financial-accounts', id as string);
      getDoc(accountDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setName(data.name || '');
            setType(data.type || 'خزينة');
            setCurrency(data.currency || 'SAR');
            setBalance(data.balance ?? 0);
            setStatus(data.status || 'نشط');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على الحساب.',
            });
            router.push('/finance/safes-bank-accounts');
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
        description: 'الرجاء إدخال اسم الحساب/الخزينة.',
      });
      return;
    }

    setLoading(true);
    try {
      const accountDocRef = doc(firestore, 'users', user.uid, 'financial-accounts', id as string);
      await updateDoc(accountDocRef, {
        name,
        type,
        currency,
        balance: Number(balance),
        status,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث الحساب بنجاح.',
      });
      router.push('/finance/safes-bank-accounts');
    } catch (error) {
      console.error('Error updating account: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث الحساب.',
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
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل حساب/خزينة</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل الخزينة أو الحساب البنكي.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name">اسم الحساب/الخزينة</Label>
          <Input id="name" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
                <Label htmlFor="type">النوع</Label>
                <Select onValueChange={(v) => setType(v as AccountType)} value={type}>
                <SelectTrigger>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="خزينة">خزينة</SelectItem>
                    <SelectItem value="حساب بنكي">حساب بنكي</SelectItem>
                </SelectContent>
                </Select>
            </div>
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
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
                <Label htmlFor="balance">الرصيد الحالي</Label>
                <Input id="balance" type="number" value={balance} onChange={e => setBalance(Number(e.target.value))} />
            </div>
             <div className="space-y-2">
                <Label htmlFor="status">الحالة</Label>
                <Select onValueChange={(v) => setStatus(v as Status)} value={status}>
                <SelectTrigger>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="نشط">نشط</SelectItem>
                    <SelectItem value="غير نشط">غير نشط</SelectItem>
                </SelectContent>
                </Select>
            </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleUpdate} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </CardFooter>
    </Card>
  );
}
