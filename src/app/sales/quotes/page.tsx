'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { useFirestore, useUser } from '@/firebase';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  QuerySnapshot,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface Quote {
  id: string;
  customerName: string;
  quoteDate: any;
  expiryDate: any;
  total: number;
  status: 'مرسل' | 'مقبول' | 'مرفوض' | 'منتهي الصلاحية' | 'مسودة';
}

export default function ManageQuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const quotesCollection = collection(
        firestore,
        'users',
        user.uid,
        'quotes'
      );
      const unsubscribe = onSnapshot(
        quotesCollection,
        (snapshot: QuerySnapshot) => {
          const quotesData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Quote[];
          setQuotes(quotesData);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (quoteId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'quotes', quoteId));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف عرض السعر بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting quote: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف عرض السعر.',
      });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-right">
          <CardTitle>إدارة عروض الأسعار</CardTitle>
          <CardDescription>
            عرض وإدارة جميع عروض أسعار المبيعات الخاصة بك من هنا.
          </CardDescription>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/sales/quotes/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إنشاء عرض سعر
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>عرض السعر</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>العميل</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>تاريخ الانتهاء</TableHead>
                <TableHead className="text-right">المبلغ</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quotes.map(quote => (
                <TableRow key={quote.id}>
                  <TableCell className="font-medium">
                    {quote.id.substring(0, 7).toUpperCase()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        quote.status === 'مقبول'
                          ? 'default'
                          : quote.status === 'مرسل'
                          ? 'secondary'
                          : quote.status === 'مرفوض' ||
                            quote.status === 'منتهي الصلاحية'
                          ? 'destructive'
                          : 'outline'
                      }
                      className={
                        quote.status === 'مقبول'
                          ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : quote.status === 'مرسل'
                          ? 'bg-blue-500/20 text-blue-700 hover:bg-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400'
                          : quote.status === 'مرفوض' ||
                            quote.status === 'منتهي الصلاحية'
                          ? 'bg-red-500/20 text-red-700 hover:bg-red-500/30 dark:bg-red-500/10 dark:text-red-400'
                          : ''
                      }
                    >
                      {quote.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{quote.customerName}</TableCell>
                  <TableCell>
                    {quote.quoteDate?.toDate().toLocaleDateString('ar-SA')}
                  </TableCell>
                  <TableCell>
                    {quote.expiryDate?.toDate().toLocaleDateString('ar-SA')}
                  </TableCell>
                  <TableCell className="text-right">
                    {quote.total.toFixed(2)} ر.س.
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/sales/quotes/edit/${quote.id}`}>
                            تعديل
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(quote.id)}
                        >
                          حذف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
