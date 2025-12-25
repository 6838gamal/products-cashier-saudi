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
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type ExpenseStatus = 'مدفوع' | 'مستحق' | 'مرفوض';

export default function CreateExpensePage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [status, setStatus] = useState<ExpenseStatus>('مستحق');
  const [notes, setNotes] = useState('');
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
        description: 'يجب تسجيل الدخول لإضافة مصروف.',
      });
      return;
    }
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
      const expensesCollection = collection(firestore, 'users', user.uid, 'expenses');
      await addDoc(expensesCollection, {
        date,
        category,
        amount: Number(amount),
        status,
        notes,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة المصروف الجديد بنجاح.',
      });
      router.push('/finance/expenses');
    } catch (error) {
      console.error('Error adding expense: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة المصروف.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة مصروف جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لتسجيل مصروف جديد.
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
            <Input id="category" placeholder="مثال: إيجار المكتب" value={category} onChange={e => setCategory(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="amount">المبلغ</Label>
            <Input id="amount" type="number" placeholder="0.00" value={amount} onChange={e => setAmount(Number(e.target.value))} />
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
            <Textarea id="notes" placeholder="ملاحظات إضافية حول المصروف..." value={notes} onChange={(e) => setNotes(e.target.value)} />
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
