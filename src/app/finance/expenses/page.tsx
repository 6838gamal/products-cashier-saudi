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
import { collection, deleteDoc, doc, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface Expense {
  id: string;
  date: any;
  category: string;
  amount: number;
  status: 'مدفوع' | 'مستحق' | 'مرفوض';
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const expensesCollection = collection(firestore, 'users', user.uid, 'expenses');
      const unsubscribe = onSnapshot(expensesCollection, (snapshot: QuerySnapshot) => {
        const expensesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Expense[];
        setExpenses(expensesData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (expenseId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'expenses', expenseId));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف المصروف بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting expense: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف المصروف.',
      });
    }
  };


  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-right">
          <CardTitle>إدارة المصروفات</CardTitle>
          <CardDescription>
            تتبع وتسجيل جميع مصروفات عملك بكفاءة.
          </CardDescription>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/finance/expenses/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة مصروف
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المعرف</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>الفئة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">المبلغ</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.map(expense => (
                <TableRow key={expense.id}>
                  <TableCell className="font-medium">{expense.id.substring(0,7).toUpperCase()}</TableCell>
                  <TableCell>{expense.date?.toDate().toLocaleDateString('ar-SA')}</TableCell>
                  <TableCell>{expense.category}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        expense.status === 'مدفوع'
                          ? 'default'
                          : expense.status === 'مستحق'
                          ? 'secondary'
                          : 'destructive'
                      }
                       className={
                        expense.status === 'مدفوع'
                          ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30'
                          : expense.status === 'مستحق'
                          ? 'bg-amber-500/20 text-amber-700 hover:bg-amber-500/30'
                          : 'bg-red-500/20 text-red-700 hover:bg-red-500/30'
                      }
                    >
                      {expense.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{expense.amount.toFixed(2)} ر.س.</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                           <Link href={`/finance/expenses/edit/${expense.id}`}>تعديل</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(expense.id)}>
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
