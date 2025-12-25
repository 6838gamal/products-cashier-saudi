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

type AccountType = 'رئيسي' | 'فرعي';

export default function EditAccountPage() {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('فرعي');
  const [level, setLevel] = useState<number>(1);
  const [balance, setBalance] = useState<number | ''>(0);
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
      const accountDocRef = doc(firestore, 'users', user.uid, 'chart-of-accounts', id as string);
      getDoc(accountDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setCode(data.code || '');
            setName(data.name || '');
            setType(data.type || 'فرعي');
            setLevel(data.level || 1);
            setBalance(data.balance ?? 0);
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على الحساب.',
            });
            router.push('/general-ledger/chart-of-accounts');
          }
        })
        .finally(() => setPageLoading(false));
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;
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
      const accountDocRef = doc(firestore, 'users', user.uid, 'chart-of-accounts', id as string);
      await updateDoc(accountDocRef, {
        code,
        name,
        type,
        level: Number(level),
        balance: Number(balance),
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث الحساب بنجاح.',
      });
      router.push('/general-ledger/chart-of-accounts');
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
        <p className="mr-2">جاري تحميل بيانات الحساب...</p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل الحساب</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل الحساب في دليل الحسابات.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="account-code">رمز الحساب</Label>
            <Input id="account-code" value={code} onChange={e => setCode(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="account-name">اسم الحساب</Label>
            <Input id="account-name" value={name} onChange={e => setName(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="account-type">نوع الحساب</Label>
            <Select onValueChange={v => setType(v as AccountType)} value={type}>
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
            <Input
              id="account-level"
              type="number"
              value={level}
              onChange={e => setLevel(Number(e.target.value))}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="current-balance">الرصيد الحالي</Label>
          <Input
            id="current-balance"
            type="number"
            value={balance}
            onChange={e => setBalance(Number(e.target.value))}
          />
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleUpdate} disabled={loading}>
          {loading ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}
          {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </CardFooter>
    </Card>
  );
}
