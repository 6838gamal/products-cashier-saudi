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

export default function EditCustomerPage() {
  const [customerName, setCustomerName] = useState('');
  const [customerType, setCustomerType] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [vatNumber, setVatNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [status, setStatus] = useState<'نشط' | 'غير نشط'>('نشط');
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
      const customerDocRef = doc(firestore, 'users', user.uid, 'customers', id as string);
      getDoc(customerDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setCustomerName(data.customerName || '');
            setCustomerType(data.customerType || '');
            setEmail(data.email || '');
            setPhone(data.phone || '');
            setAddress(data.address || '');
            setVatNumber(data.vatNumber || '');
            setContactPerson(data.contactPerson || '');
            setStatus(data.status || 'نشط');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على العميل.',
            });
            router.push('/customers/manage');
          }
        })
        .finally(() => setPageLoading(false));
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'يجب عليك تسجيل الدخول لتعديل عميل.',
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
      const customerDocRef = doc(firestore, 'users', user.uid, 'customers', id as string);
      await updateDoc(customerDocRef, {
        customerName,
        customerType,
        email,
        phone,
        address,
        vatNumber,
        contactPerson,
        status,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث بيانات العميل بنجاح.',
      });
      router.push('/customers/manage');
    } catch (error) {
      console.error('Error updating customer: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث بيانات العميل.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mr-2">جاري تحميل بيانات العميل...</p>
        </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل بيانات العميل</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل بيانات العميل.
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
        <div className="space-y-2">
          <Label htmlFor="status">الحالة</Label>
          <Select onValueChange={(value) => setStatus(value as 'نشط' | 'غير نشط')} value={status}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="نشط">نشط</SelectItem>
                <SelectItem value="غير نشط">غير نشط</SelectItem>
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
