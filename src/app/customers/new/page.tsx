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
import { logActivity } from '@/lib/activity-log';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function CreateCustomerPage() {
  const [customerName, setCustomerName] = useState('');
  const [customerType, setCustomerType] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [vatNumber, setVatNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [loading, setLoading] = useState(false);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  const handleSave = async () => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'يجب عليك تسجيل الدخول لإضافة عميل.',
      });
      return;
    }
    if (!customerName || !customerType || !email) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء الحقول الإلزامية (الاسم، النوع، البريد الإلكتروني).',
      });
      return;
    }

    setLoading(true);
    try {
      const customersCollection = collection(firestore, 'users', user.uid, 'customers');
      const docRef = await addDoc(customersCollection, {
        customerName,
        customerType,
        email,
        phone,
        address,
        vatNumber,
        contactPerson,
        status: 'نشط',
        createdAt: serverTimestamp(),
      });

      await logActivity(firestore, user, {
        action: 'إضافة عميل',
        details: `تم إضافة العميل الجديد: ${customerName} (المعرف: ${docRef.id})`,
      });

      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة العميل الجديد بنجاح.',
      });
      router.push('/customers/manage');
    } catch (error) {
      console.error('Error adding customer: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة العميل.',
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة عميل جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإضافة عميل جديد إلى النظام.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="customer-name">اسم العميل</Label>
            <Input id="customer-name" placeholder="مثال: شركة المشاريع المبتكرة" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer-type">نوع العميل</Label>
            <Select onValueChange={setCustomerType} value={customerType}>
              <SelectTrigger>
                <SelectValue placeholder="اختر نوع العميل" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="فرد">فرد</SelectItem>
                <SelectItem value="شركة">شركة</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" type="email" placeholder="contact@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">رقم الهاتف</Label>
            <Input id="phone" type="tel" placeholder="+٩٦٦ ٥٠ ١٢٣ ٤٥٦٧" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="address">العنوان</Label>
            <Textarea id="address" placeholder="ادخل عنوان العميل هنا..." value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
         <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="vat-number">الرقم الضريبي</Label>
            <Input id="vat-number" placeholder="ادخل الرقم الضريبي إن وجد" value={vatNumber} onChange={(e) => setVatNumber(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-person">الشخص المسؤول</Label>
            <Input id="contact-person" placeholder="اسم الشخص المسؤول للتواصل" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex-col sm:flex-row justify-end gap-2">
        <Button onClick={handleSave} disabled={loading} className="w-full sm:w-auto">
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ العميل'}
        </Button>
      </CardFooter>
    </Card>
  );
}
