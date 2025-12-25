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
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Loader2, Save } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type ExpenseStatus = 'مدفوع' | 'مستحق' | 'مرفوض';

export default function EditExpensePage() {
  const [date, setDate] = useState<Date | undefined>();
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [status, setStatus] = useState<ExpenseStatus>('مستحق');
  const [notes, setNotes] = useState('');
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
      const expenseDocRef = doc(firestore, 'users', user.uid, 'expenses', id as string);
      getDoc(expenseDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setDate(data.date?.toDate());
            setCategory(data.category || '');
            setAmount(data.amount || '');
            setStatus(data.status || 'مستحق');
            setNotes(data.notes || '');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على المصروف.',
            });
            router.push('/finance/expenses');
          }
        })
        .finally(() => setPageLoading(false));
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;
    if (!category || !amount || amount <= 0) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء الفئة والمبلغ بقيم صحيحة.',
      });
      return;
    }

    setLoading(true);
    try {
      const expenseDocRef = doc(firestore, 'users', user.uid, 'expenses', id as string);
      await updateDoc(expenseDocRef, {
        date,
        category,
        amount: Number(amount),
        status,
        notes,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث بيانات المصروف بنجاح.',
      });
      router.push('/finance/expenses');
    } catch (error) {
      console.error('Error updating expense: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث المصروف.',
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
        <CardTitle>تعديل المصروف</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل المصروف.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="date">التاريخ</Label>
            <Input id="date" type="date" value={date?.toISOString().split('T')[0] || ''} onChange={e => setDate(new Date(e.target.value))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">الفئة</Label>
            <Input id="category" value={category} onChange={e => setCategory(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="amount">المبلغ</Label>
            <Input id="amount" type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">الحالة</Label>
            <Select onValueChange={(v) => setStatus(v as ExpenseStatus)} value={status}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="مستحق">مستحق</SelectItem>
                <SelectItem value="مدفوع">مدفوع</SelectItem>
                <SelectItem value="مرفوض">مرفوض</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="notes">ملاحظات</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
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
