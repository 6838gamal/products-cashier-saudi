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

type ProductType = 'منتج مخزني' | 'خدمة' | 'منتج استهلاكي';

export default function CreateProductPage() {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [type, setType] = useState<ProductType>('منتج مخزني');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState<number | ''>('');
  const [price, setPrice] = useState<number | ''>('');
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
        description: 'يجب عليك تسجيل الدخول لإضافة منتج.',
      });
      return;
    }
    if (!name || !sku || !type || !price) {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'الرجاء ملء الحقول الإلزامية.',
      });
      return;
    }

    setLoading(true);
    try {
      const productsCollection = collection(firestore, 'users', user.uid, 'products');
      const stockValue = type === 'منتج مخزني' ? (stock || 0) : 'N/A';
      const status = type === 'خدمة' ? 'نشط' : (stockValue > 0 ? 'متوفر' : 'نفذ المخزون');

      await addDoc(productsCollection, {
        name,
        sku,
        type,
        category,
        stock: stockValue,
        price: Number(price),
        status,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'تم الحفظ',
        description: 'تمت إضافة المنتج الجديد بنجاح.',
      });
      router.push('/inventory/products-services');
    } catch (error) {
      console.error('Error adding product: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة المنتج.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة منتج/خدمة جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لإضافة منتج أو خدمة جديدة.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="product-name">اسم المنتج/الخدمة</Label>
            <Input id="product-name" placeholder="مثال: مطبخ ألمنيوم مودرن" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-sku">SKU / الرمز</Label>
            <Input id="product-sku" placeholder="مثال: KIT-001" value={sku} onChange={(e) => setSku(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
           <div className="space-y-2">
            <Label htmlFor="product-type">النوع</Label>
            <Select onValueChange={(v) => setType(v as ProductType)} value={type}>
              <SelectTrigger>
                <SelectValue placeholder="اختر نوع المنتج" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="منتج مخزني">منتج مخزني</SelectItem>
                <SelectItem value="خدمة">خدمة</SelectItem>
                <SelectItem value="منتج استهلاكي">منتج استهلاكي</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-category">الفئة</Label>
            <Input id="product-category" placeholder="مثال: مطابخ" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="product-price">سعر البيع</Label>
            <Input id="product-price" type="number" placeholder="0.00" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
          </div>
          {type === 'منتج مخزني' && (
            <div className="space-y-2">
                <Label htmlFor="product-stock">رصيد المخزون</Label>
                <Input id="product-stock" type="number" placeholder="0" value={stock} onChange={(e) => setStock(Number(e.target.value))} />
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex-col sm:flex-row justify-end gap-2">
        <Button onClick={handleSave} disabled={loading}>
          <Save className="ml-2 h-4 w-4" /> {loading ? 'جاري الحفظ...' : 'حفظ'}
        </Button>
      </CardFooter>
    </Card>
  );
}
