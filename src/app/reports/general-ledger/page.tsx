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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table';
import { Download, Loader2 } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { collection, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';

interface Account {
  id: string;
  code: string;
  name: string;
  balance: number;
}

export default function TrialBalancePage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { user } = useUser();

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

  const totalDebit = accounts.reduce(
    (sum, acc) => (acc.balance > 0 ? sum + acc.balance : sum),
    0
  );
  const totalCredit = accounts.reduce(
    (sum, acc) => (acc.balance < 0 ? sum + Math.abs(acc.balance) : sum),
    0
  );

  const handleExportCSV = () => {
    const csvRows = [
      ['رمز الحساب', 'اسم الحساب', 'مدين', 'دائن'].join(','),
      ...accounts.map(acc =>
        [
          `"${acc.code}"`,
          `"${acc.name}"`,
          acc.balance > 0 ? acc.balance : 0,
          acc.balance < 0 ? Math.abs(acc.balance) : 0,
        ].join(',')
      ),
       ['', 'الإجمالي', totalDebit.toFixed(2), totalCredit.toFixed(2)].join(',')
    ];

    const csvContent =
      'data:text/csv;charset=utf-8,' + '\uFEFF' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'ميزان_المراجعة.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>ميزان المراجعة</CardTitle>
          <CardDescription>
            يعرض أرصدة جميع الحسابات المدينة والدائنة في فترة محددة.
          </CardDescription>
        </div>
        <Button
          onClick={handleExportCSV}
          disabled={loading || accounts.length === 0}
        >
          <Download className="ml-2 h-4 w-4" />
          تصدير إلى CSV
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رمز الحساب</TableHead>
                <TableHead>اسم الحساب</TableHead>
                <TableHead className="text-right">مدين (ر.س.)</TableHead>
                <TableHead className="text-right">دائن (ر.س.)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center p-8">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                    <p className="mt-2">جاري تحميل ميزان المراجعة...</p>
                  </TableCell>
                </TableRow>
              ) : accounts.length > 0 ? (
                accounts.map(account => (
                  <TableRow key={account.id}>
                    <TableCell className="font-medium">{account.code}</TableCell>
                    <TableCell>{account.name}</TableCell>
                    <TableCell className="text-right font-mono">
                      {account.balance > 0 ? account.balance.toFixed(2) : '0.00'}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {account.balance < 0
                        ? Math.abs(account.balance).toFixed(2)
                        : '0.00'}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center p-8 text-muted-foreground"
                  >
                    لا توجد حسابات لعرضها في دليل الحسابات.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2} className="font-bold">الإجمالي</TableCell>
                <TableCell className="text-right font-bold font-mono">
                  {totalDebit.toFixed(2)}
                </TableCell>
                <TableCell className={`text-right font-bold font-mono ${totalDebit !== totalCredit ? 'text-destructive' : ''}`}>
                  {totalCredit.toFixed(2)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
