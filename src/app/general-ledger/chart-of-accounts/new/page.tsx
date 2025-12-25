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
import { Save, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type AccountType = 'رئيسي' | 'فرعي';

export default function CreateAccountPage() {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('فرعي');
  const [level, setLevel] = useState<number>(1);
  const [balance, setBalance] = useState<number | ''>(0);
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
    if (!code || !name) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء إدخال رمز واسم الحساب.',
      });
      return;
    }

    setLoading(true);
    try {
      const accountsCollection = collection(
        firestore,
        'users',
        user.uid,
        'chart-of-accounts'
      );
      await addDoc(accountsCollection, {
        code,
        name,
        type,
        level: Number(level),
        balance: Number(balance),
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة الحساب الجديد بنجاح.',
      });
      router.push('/general-ledger/chart-of-accounts');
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
        <CardTitle>إضافة حساب جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإضافة حساب جديد إلى دليل الحسابات.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
                <Label htmlFor="account-code">رمز الحساب</Label>
                <Input id="account-code" placeholder="مثال: 110101" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="account-name">اسم الحساب</Label>
                <Input id="account-name" placeholder="مثال: الصندوق" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="account-type">نوع الحساب</Label>
            <Select onValueChange={(v) => setType(v as AccountType)} value={type}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="رئيسي">رئيسي</SelectItem>
                <SelectItem value="فرعي">فرعي</SelectItem>
              </SelectContent>
            </Select>
          </div>
           <div className="space-y-2">
            <Label htmlFor="account-level">المستوى</Label>
            <Input id="account-level" type="number" placeholder="1" value={level} onChange={(e) => setLevel(Number(e.target.value))} />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="opening-balance">الرصيد الافتتاحي</Label>
          <Input id="opening-balance" type="number" placeholder="0.00" value={balance} onChange={(e) => setBalance(Number(e.target.value))} />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleSave} disabled={loading}>
          {loading ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}
          {loading ? 'جاري الحفظ...' : 'حفظ الحساب'}
        </Button>
      </CardFooter>
    </Card>
  );
}
