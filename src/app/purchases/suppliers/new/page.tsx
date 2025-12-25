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
import { Textarea } from '@/components/ui/textarea';

type Status = 'نشط' | 'غير نشط';

export default function CreateSupplierPage() {
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [vatNumber, setVatNumber] = useState('');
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
        description: 'يجب عليك تسجيل الدخول لإضافة مورد.',
      });
      return;
    }
    if (!name || !contactPerson || !email) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء الحقول الإلزامية (الاسم، جهة الاتصال، البريد الإلكتروني).',
      });
      return;
    }

    setLoading(true);
    try {
      const suppliersCollection = collection(firestore, 'users', user.uid, 'suppliers');
      await addDoc(suppliersCollection, {
        name,
        contactPerson,
        email,
        phone,
        address,
        vatNumber,
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة المورد الجديد بنجاح.',
      });
      router.push('/purchases/suppliers');
    } catch (error) {
      console.error('Error adding supplier: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة المورد.',
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة مورد جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإضافة مورد جديد إلى النظام.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="supplier-name">اسم المورد</Label>
            <Input id="supplier-name" placeholder="مثال: شركة المواد الأولية" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-person">الشخص المسؤول</Label>
            <Input id="contact-person" placeholder="اسم الشخص المسؤول للتواصل" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" type="email" placeholder="supplier@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">رقم الهاتف</Label>
            <Input id="phone" type="tel" placeholder="+٩٦٦ ٥٠ ١٢٣ ٤٥٦٧" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="address">العنوان</Label>
            <Textarea id="address" placeholder="ادخل عنوان المورد هنا..." value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
         <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="vat-number">الرقم الضريبي</Label>
            <Input id="vat-number" placeholder="ادخل الرقم الضريبي إن وجد" value={vatNumber} onChange={(e) => setVatNumber(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">الحالة</Label>
            <Select onValueChange={(value) => setStatus(value as Status)} value={status}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الحالة" />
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
        <Button onClick={handleSave} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ المورد'}
        </Button>
      </CardFooter>
    </Card>
  );
}
