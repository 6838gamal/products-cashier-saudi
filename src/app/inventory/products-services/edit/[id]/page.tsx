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
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Save, Loader2 } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type ProductType = 'منتج مخزني' | 'خدمة' | 'منتج استهلاكي';

export default function EditProductPage() {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [type, setType] = useState<ProductType>('منتج مخزني');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState<number | string | ''>('');
  const [price, setPrice] = useState<number | ''>('');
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
      const productDocRef = doc(firestore, 'users', user.uid, 'products', id as string);
      getDoc(productDocRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setName(data.name || '');
            setSku(data.sku || '');
            setType(data.type || 'منتج مخزني');
            setCategory(data.category || '');
            setStock(data.stock ?? '');
            setPrice(data.price ?? '');
          } else {
            toast({
              variant: 'destructive',
              title: 'خطأ',
              description: 'لم يتم العثور على المنتج.',
            });
            router.push('/inventory/products-services');
          }
        })
        .finally(() => setPageLoading(false));
    }
  }, [user, firestore, id, router, toast]);

  const handleUpdate = async () => {
    if (!user || !firestore) return;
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
      const productDocRef = doc(firestore, 'users', user.uid, 'products', id as string);
      const stockValue = type === 'منتج مخزني' ? (stock || 0) : 'N/A';
      const status = type === 'خدمة' ? 'نشط' : (stockValue > 0 ? 'متوفر' : 'نفذ المخزون');

      await updateDoc(productDocRef, {
        name,
        sku,
        type,
        category,
        stock: stockValue,
        price: Number(price),
        status,
      });
      toast({
        title: 'تم التحديث',
        description: 'تم تحديث بيانات المنتج بنجاح.',
      });
      router.push('/inventory/products-services');
    } catch (error) {
      console.error('Error updating product: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث المنتج.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mr-2">جاري تحميل بيانات المنتج...</p>
        </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>تعديل منتج/خدمة</CardTitle>
        <CardDescription>
          قم بتحديث النموذج أدناه لتعديل المنتج أو الخدمة.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="product-name">اسم المنتج/الخدمة</Label>
            <Input id="product-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-sku">SKU / الرمز</Label>
            <Input id="product-sku" value={sku} onChange={(e) => setSku(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
           <div className="space-y-2">
            <Label htmlFor="product-type">النوع</Label>
            <Select onValueChange={(v) => setType(v as ProductType)} value={type}>
              <SelectTrigger>
                <SelectValue />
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
            <Input id="product-category" value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="product-price">سعر البيع</Label>
            <Input id="product-price" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
          </div>
          {type === 'منتج مخزني' && (
            <div className="space-y-2">
                <Label htmlFor="product-stock">رصيد المخزون</Label>
                <Input id="product-stock" type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} />
            </div>
          )}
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
