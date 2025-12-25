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
import { Landmark, MoreHorizontal, PlusCircle, Wallet, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useFirestore, useUser } from '@/firebase';
import { collection, deleteDoc, doc, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface Account {
  id: string;
  name: string;
  type: 'خزينة' | 'حساب بنكي';
  currency: string;
  balance: number;
  status: 'نشط' | 'غير نشط';
}

export default function SafesBankAccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const accountsCollection = collection(firestore, 'users', user.uid, 'financial-accounts');
      const unsubscribe = onSnapshot(accountsCollection, (snapshot: QuerySnapshot) => {
        const accountsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Account[];
        setAccounts(accountsData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (accountId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'financial-accounts', accountId));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف الحساب بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting account: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف الحساب.',
      });
    }
  };


  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-right">
          <CardTitle>الخزائن والحسابات البنكية</CardTitle>
          <CardDescription>
            إدارة جميع الخزائن والحسابات البنكية الخاصة بك.
          </CardDescription>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/finance/safes-bank-accounts/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة حساب/خزينة
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الاسم</TableHead>
                <TableHead>النوع</TableHead>
                <TableHead>العملة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">الرصيد الحالي</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map(account => (
                <TableRow key={account.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {account.type === 'خزينة' ? <Wallet className="h-5 w-5 text-muted-foreground" /> : <Landmark className="h-5 w-5 text-muted-foreground" />}
                      <span className="font-medium">{account.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{account.type}</TableCell>
                  <TableCell>{account.currency}</TableCell>
                  <TableCell>
                    <Badge
                      variant={account.status === 'نشط' ? 'default' : 'destructive'}
                    >
                      {account.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">{account.balance.toFixed(2)} ر.س.</TableCell>
                   <TableCell className="text-right">
                     <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                           <Link href={`/finance/safes-bank-accounts/edit/${account.id}`}>تعديل</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(account.id)}>
                          <Trash2 className="h-4 w-4 ml-2" />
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
