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
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Save, Loader2 } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function EditRolePage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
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
        const roleDocRef = doc(firestore, 'users', user.uid, 'employee-roles', id as string);
        getDoc(roleDocRef)
            .then(docSnap => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setName(data.name || '');
                setDescription(data.description || '');
            } else {
                toast({
                variant: 'destructive',
                title: 'خطأ',
                description: 'لم يتم العثور على الدور.',
                });
                router.push('/employees/roles');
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
        description: 'الرجاء ملء اسم الدور.',
      });
      return;
    }

    setLoading(true);
    try {
      const roleDocRef = doc(firestore, 'users', user.uid, 'employee-roles', id as string);
      await updateDoc(roleDocRef, {
        name,
        description,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث بيانات الدور بنجاح.',
      });
      router.push('/employees/roles');
    } catch (error) {
      console.error('Error updating role: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث بيانات الدور.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mr-2">جاري تحميل بيانات الدور...</p>
        </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل الدور الوظيفي</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل الدور الوظيفي.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
            <Label htmlFor="role-name">اسم الدور</Label>
            <Input id="role-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
            <Label htmlFor="role-description">الوصف</Label>
            <Textarea id="role-description" value={description} onChange={(e) => setDescription(e.target.value)} />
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
