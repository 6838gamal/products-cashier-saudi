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

type AccountType = 'خزينة' | 'حساب بنكي';
type Status = 'نشط' | 'غير نشط';

export default function CreateFinancialAccountPage() {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('خزينة');
  const [currency, setCurrency] = useState('SAR');
  const [balance, setBalance] = useState<number | ''>(0);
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
        description: 'يجب تسجيل الدخول لإضافة حساب.',
      });
      return;
    }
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
      const accountsCollection = collection(firestore, 'users', user.uid, 'financial-accounts');
      await addDoc(accountsCollection, {
        name,
        type,
        currency,
        balance: Number(balance),
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة الحساب الجديد بنجاح.',
      });
      router.push('/finance/safes-bank-accounts');
    } catch (error) {
      console.error('Error adding account: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة الحساب.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة حساب/خزينة جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإضافة خزينة أو حساب بنكي جديد.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name">اسم الحساب/الخزينة</Label>
          <Input id="name" placeholder="مثال: الخزينة الرئيسية" value={name} onChange={e => setName(e.target.value)} />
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
                <Label htmlFor="balance">الرصيد الافتتاحي</Label>
                <Input id="balance" type="number" placeholder="0.00" value={balance} onChange={e => setBalance(Number(e.target.value))} />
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
        <Button onClick={handleSave} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ'}
        </Button>
      </CardFooter>
    </Card>
  );
}
