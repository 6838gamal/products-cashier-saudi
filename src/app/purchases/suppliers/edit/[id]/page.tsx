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
import { Save, Loader2 } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type Status = 'نشط' | 'غير نشط';

export default function EditSupplierPage() {
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [vatNumber, setVatNumber] = useState('');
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
      const supplierDocRef = doc(firestore, 'users', user.uid, 'suppliers', id as string);
      getDoc(supplierDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setName(data.name || '');
            setContactPerson(data.contactPerson || '');
            setEmail(data.email || '');
            setPhone(data.phone || '');
            setAddress(data.address || '');
            setVatNumber(data.vatNumber || '');
            setStatus(data.status || 'نشط');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على المورد.',
            });
            router.push('/purchases/suppliers');
          }
        })
        .finally(() => setPageLoading(false));
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;

    if (!name || !contactPerson || !email) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء الحقول الإلزامية.',
      });
      return;
    }

    setLoading(true);
    try {
      const supplierDocRef = doc(firestore, 'users', user.uid, 'suppliers', id as string);
      await updateDoc(supplierDocRef, {
        name,
        contactPerson,
        email,
        phone,
        address,
        vatNumber,
        status,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث بيانات المورد بنجاح.',
      });
      router.push('/purchases/suppliers');
    } catch (error) {
      console.error('Error updating supplier: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث بيانات المورد.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mr-2">جاري تحميل بيانات المورد...</p>
        </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل بيانات المورد</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل بيانات المورد.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="supplier-name">اسم المورد</Label>
            <Input id="supplier-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-person">الشخص المسؤول</Label>
            <Input id="contact-person" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">رقم الهاتف</Label>
            <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="address">العنوان</Label>
            <Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
         <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="vat-number">الرقم الضريبي</Label>
            <Input id="vat-number" value={vatNumber} onChange={(e) => setVatNumber(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">الحالة</Label>
            <Select onValueChange={(value) => setStatus(value as Status)} value={status}>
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
      <CardFooter className="flex-col sm:flex-row justify-end gap-2">
        <Button onClick={handleUpdate} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
        </Button>
      </CardFooter>
    </Card>
  );
}
