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
import { addDoc, collection, serverTimestamp, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface Role {
  id: string;
  name: string;
}

export default function CreateEmployeePage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [joinDate, setJoinDate] = useState<Date | undefined>(new Date());
  const [status, setStatus] = useState<'نشط' | 'في إجازة'>('نشط');
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (user && firestore) {
      const rolesCollection = collection(firestore, 'users', user.uid, 'employee-roles');
      const unsubscribe = onSnapshot(rolesCollection, (snapshot: QuerySnapshot) => {
        const rolesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Role[];
        setRoles(rolesData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleSave = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'يجب عليك تسجيل الدخول لإضافة موظف.',
      });
      return;
    }
    if (!name || !email || !role || !joinDate) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء جميع الحقول الإلزامية.',
      });
      return;
    }

    setLoading(true);
    try {
      const employeesCollection = collection(firestore, 'users', user.uid, 'employees');
      await addDoc(employeesCollection, {
        name,
        email,
        role,
        joinDate,
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة الموظف الجديد بنجاح.',
      });
      router.push('/employees/manage');
    } catch (error) {
      console.error('Error adding employee: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة الموظف.',
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة موظف جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإضافة موظف جديد إلى النظام.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="employee-name">اسم الموظف</Label>
            <Input id="employee-name" placeholder="مثال: عبدالله الأحمد" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="employee-email">البريد الإلكتروني</Label>
            <Input id="employee-email" type="email" placeholder="employee@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="employee-role">الدور الوظيفي</Label>
            <Select onValueChange={setRole} value={role}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الدور الوظيفي" />
              </SelectTrigger>
              <SelectContent>
                {roles.map(r => (
                  <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="join-date">تاريخ الانضمام</Label>
            <Input id="join-date" type="date" value={joinDate?.toISOString().split('T')[0] || ''} onChange={(e) => setJoinDate(new Date(e.target.value))} />
          </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="status">الحالة</Label>
            <Select onValueChange={(value) => setStatus(value as 'نشط' | 'في إجازة')} value={status}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="نشط">نشط</SelectItem>
                <SelectItem value="في إجازة">في إجازة</SelectItem>
              </SelectContent>
            </Select>
        </div>
      </CardContent>
      <CardFooter className="flex-col sm:flex-row justify-end gap-2">
        <Button onClick={handleSave} disabled={loading} className="w-full sm:w-auto">
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ الموظف'}
        </Button>
      </CardFooter>
    </Card>
  );
}
