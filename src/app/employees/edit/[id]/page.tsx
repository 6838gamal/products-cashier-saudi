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
import { doc, getDoc, updateDoc, collection, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { Save, Loader2 } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Role {
  id: string;
  name: string;
}

export default function EditEmployeePage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [joinDate, setJoinDate] = useState<Date | undefined>();
  const [status, setStatus] = useState<'نشط' | 'في إجازة'>('نشط');
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  useEffect(() => {
    if (user && firestore) {
        const rolesCollection = collection(firestore, 'users', user.uid, 'employee-roles');
        const unsubRoles = onSnapshot(rolesCollection, (snapshot: QuerySnapshot) => {
            const rolesData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            })) as Role[];
            setRoles(rolesData);
        });

        if(id) {
            const employeeDocRef = doc(firestore, 'users', user.uid, 'employees', id as string);
            getDoc(employeeDocRef)
                .then(docSnap => {
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setName(data.name || '');
                    setEmail(data.email || '');
                    setRole(data.role || '');
                    setJoinDate(data.joinDate?.toDate());
                    setStatus(data.status || 'نشط');
                } else {
                    toast({
                    variant: 'destructive',
                    title: 'خطأ',
                    description: 'لم يتم العثور على الموظف.',
                    });
                    router.push('/employees/manage');
                }
                })
                .finally(() => setPageLoading(false));
        }
        return () => unsubRoles();
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;
    if (!name || !email || !role || !joinDate) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء الحقول الإلزامية.',
      });
      return;
    }

    setLoading(true);
    try {
      const employeeDocRef = doc(firestore, 'users', user.uid, 'employees', id as string);
      await updateDoc(employeeDocRef, {
        name,
        email,
        role,
        joinDate,
        status,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث بيانات الموظف بنجاح.',
      });
      router.push('/employees/manage');
    } catch (error) {
      console.error('Error updating employee: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث بيانات الموظف.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mr-2">جاري تحميل بيانات الموظف...</p>
        </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل بيانات الموظف</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل بيانات الموظف.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="employee-name">اسم الموظف</Label>
            <Input id="employee-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="employee-email">البريد الإلكتروني</Label>
            <Input id="employee-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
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
        <Button onClick={handleUpdate} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </CardFooter>
    </Card>
  );
}
