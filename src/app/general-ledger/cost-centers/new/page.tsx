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
import { Save, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Status = 'نشط' | 'مغلق';

export default function CreateCostCenterPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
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
        description: 'يجب تسجيل الدخول لإضافة مركز تكلفة.',
      });
      return;
    }
    if (!name) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء إدخال اسم مركز التكلفة.',
      });
      return;
    }

    setLoading(true);
    try {
      const centersCollection = collection(
        firestore,
        'users',
        user.uid,
        'cost-centers'
      );
      await addDoc(centersCollection, {
        name,
        description,
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة مركز التكلفة الجديد بنجاح.',
      });
      router.push('/general-ledger/cost-centers');
    } catch (error) {
      console.error('Error adding cost center: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة مركز التكلفة.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة مركز تكلفة جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإضافة مركز تكلفة جديد.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name">اسم مركز التكلفة</Label>
          <Input
            id="name"
            placeholder="مثال: قسم المبيعات"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">الوصف</Label>
          <Textarea
            id="description"
            placeholder="وصف موجز لمركز التكلفة..."
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">الحالة</Label>
          <Select
            onValueChange={value => setStatus(value as Status)}
            value={status}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="نشط">نشط</SelectItem>
              <SelectItem value="مغلق">مغلق</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={handleSave} disabled={loading}>
          {loading ? (
            <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="ml-2 h-4 w-4" />
          )}
          {loading ? 'جاري الحفظ...' : 'حفظ'}
        </Button>
      </CardFooter>
    </Card>
  );
}
