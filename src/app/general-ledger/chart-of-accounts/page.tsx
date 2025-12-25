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
import { Button } from '@/components/ui/button';
import { FileDown, Loader2, MoreHorizontal, PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser } from '@/firebase';
import { collection, onSnapshot, QuerySnapshot, doc, deleteDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

interface Account {
  id: string;
  code: string;
  name: string;
  type: 'رئيسي' | 'فرعي';
  level: number;
  balance: number;
}

export default function ChartOfAccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      setLoading(true);
      const accountsCollection = collection(
        firestore,
        'users',
        user.uid,
        'chart-of-accounts'
      );
      const unsubscribe = onSnapshot(
        accountsCollection,
        (snapshot: QuerySnapshot) => {
          const accountsData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Account[];
          // Simple sort by code for now
          accountsData.sort((a, b) => a.code.localeCompare(b.code));
          setAccounts(accountsData);
          setLoading(false);
        },
        error => {
          console.error('Error fetching accounts: ', error);
          setLoading(false);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (accountId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'chart-of-accounts', accountId));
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

  const handleExportCSV = () => {
    const csvRows = [
      ['رمز الحساب', 'اسم الحساب', 'نوع الحساب', 'المستوى', 'الرصيد'].join(','), // Header row
      ...accounts.map(acc => [
        `"${acc.code}"`,
        `"${acc.name}"`,
        `"${acc.type}"`,
        acc.level,
        acc.balance || 0
      ].join(','))
    ];

    const csvContent = "data:text/csv;charset=utf-8," + '\uFEFF' + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "دليل_الحسابات.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-right">
          <CardTitle>دليل الحسابات (شجرة الحسابات)</CardTitle>
          <CardDescription>
            عرض وإدارة هيكل الحسابات المالية لشركتك.
          </CardDescription>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" onClick={handleExportCSV} className="flex-1 sm:flex-initial">
            <FileDown className="ml-2 h-4 w-4" />
            تصدير
          </Button>
          <Button asChild className="flex-1 sm:flex-initial">
            <Link href="/general-ledger/chart-of-accounts/new">
              <PlusCircle className="ml-2 h-4 w-4" />
              إضافة حساب
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رمز الحساب</TableHead>
                <TableHead>اسم الحساب</TableHead>
                <TableHead>نوع الحساب</TableHead>
                <TableHead>الرصيد الحالي (ر.س.)</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center p-8">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                    <p className="mt-2">جاري تحميل الحسابات...</p>
                  </TableCell>
                </TableRow>
              ) : accounts.length > 0 ? (
                accounts.map(account => (
                  <TableRow
                    key={account.id}
                    className={account.level === 1 ? 'bg-muted/50' : ''}
                  >
                    <TableCell className="font-medium">{account.code}</TableCell>
                    <TableCell style={{ paddingRight: `${account.level * 1.5}rem` }}>
                      {account.name}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={account.type === 'رئيسي' ? 'secondary' : 'outline'}
                      >
                        {account.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono">
                      {account.balance?.toFixed(2) || '0.00'}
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
                              <Link href={`/general-ledger/chart-of-accounts/edit/${account.id}`}>تعديل</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(account.id)}>
                              <Trash2 className="h-4 w-4 ml-2" />
                              حذف
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center p-8 text-muted-foreground"
                  >
                    لا يوجد حسابات لعرضها.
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
