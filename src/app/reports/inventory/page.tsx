'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Download, Loader2 } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { collection, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';

interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number | string;
  price: number;
  status: 'متوفر' | 'نفذ المخزون' | 'نشط';
}

export default function InventoryReportsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    if (user && firestore) {
      setLoading(true);
      const productsCollection = collection(
        firestore,
        'users',
        user.uid,
        'products'
      );
      const unsubscribe = onSnapshot(
        productsCollection,
        (snapshot: QuerySnapshot) => {
          const productsData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Product[];
          setProducts(productsData);
          setLoading(false);
        },
        error => {
          console.error('Error fetching products: ', error);
          setLoading(false);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleExportCSV = () => {
    const csvRows = [
      ['SKU', 'الاسم', 'الفئة', 'المخزون', 'السعر', 'الحالة'].join(','),
      ...products.map(p =>
        [
          `"${p.sku}"`,
          `"${p.name}"`,
          `"${p.category}"`,
          `"${p.stock}"`,
          p.price || 0,
          `"${p.status}"`
        ].join(',')
      ),
    ];

    const csvContent =
      'data:text/csv;charset=utf-8,' + '\uFEFF' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'تقرير_المخزون.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>تقرير مخزون المنتجات</CardTitle>
          <CardDescription>
            قائمة بجميع المنتجات والخدمات مع الكميات والأسعار.
          </CardDescription>
        </div>
        <Button onClick={handleExportCSV} disabled={loading || products.length === 0}>
          <Download className="ml-2 h-4 w-4" />
          تصدير إلى CSV
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>الاسم</TableHead>
                <TableHead>الفئة</TableHead>
                <TableHead>المخزون</TableHead>
                <TableHead>السعر</TableHead>
                <TableHead>الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center p-8">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                    <p className="mt-2">جاري تحميل تقرير المخزون...</p>
                  </TableCell>
                </TableRow>
              ) : products.length > 0 ? (
                products.map(product => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.sku}</TableCell>
                    <TableCell>{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>{product.stock}</TableCell>
                    <TableCell>{product.price?.toFixed(2)} ر.س.</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          product.status === 'متوفر' || product.status === 'نشط'
                            ? 'default'
                            : 'destructive'
                        }
                         className={
                        product.status === 'متوفر' || product.status === 'نشط'
                          ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30'
                          : 'bg-red-500/20 text-red-700 hover:bg-red-500/30'
                      }
                      >
                        {product.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center p-8 text-muted-foreground"
                  >
                    لا توجد منتجات لعرضها.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
