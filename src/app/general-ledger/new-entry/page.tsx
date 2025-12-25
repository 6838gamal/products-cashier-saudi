'use client';
import React, { useEffect, useState } from 'react';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter
} from '@/components/ui/table';
import { PlusCircle, Save, Trash2, Loader2 } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { addDoc, collection, onSnapshot, QuerySnapshot, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface Account {
  id: string;
  code: string;
  name: string;
  type: 'رئيسي' | 'فرعي';
}

interface EntryRow {
  id: number;
  accountId: string;
  debit: string;
  credit: string;
}

export default function NewJournalEntryPage() {
  const [rows, setRows] = useState<EntryRow[]>([
    { id: 1, accountId: '', debit: '', credit: '' },
    { id: 2, accountId: '', debit: '', credit: '' },
  ]);
  const [entryDate, setEntryDate] = useState<Date | undefined>(new Date());
  const [narration, setNarration] = useState('');
  const [notes, setNotes] = useState('');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);

  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  
  useEffect(() => {
    if (user && firestore) {
      const accountsCollection = collection(firestore, 'users', user.uid, 'chart-of-accounts');
      const unsubscribe = onSnapshot(accountsCollection, (snapshot: QuerySnapshot) => {
        const accountsData = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as Account));
        setAccounts(accountsData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);


  const handleAddRow = () => {
    setRows([...rows, { id: Date.now(), accountId: '', debit: '', credit: '' }]);
  };

  const handleRemoveRow = (id: number) => {
    setRows(rows.filter(row => row.id !== id));
  };
  
  const handleInputChange = (id: number, field: keyof EntryRow, value: string) => {
    setRows(rows.map(row => (row.id === id ? { ...row, [field]: value } : row)));
  };

  const totalDebit = rows.reduce((sum, row) => sum + (parseFloat(row.debit) || 0), 0);
  const totalCredit = rows.reduce((sum, row) => sum + (parseFloat(row.credit) || 0), 0);
  const difference = totalDebit - totalCredit;

  const handleSave = async (status: 'مسودة' | 'مرحل') => {
    if (!user) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'يجب تسجيل الدخول لإضافة قيد.' });
      return;
    }
    if (difference !== 0) {
        toast({ variant: 'destructive', title: 'خطأ', description: 'القيد غير متوازن. يجب أن يكون إجمالي المدين مساويًا لإجمالي الدائن.' });
        return;
    }
    if (!narration || rows.some(r => !r.accountId || (!r.debit && !r.credit))) {
         toast({ variant: 'destructive', title: 'خطأ', description: 'الرجاء ملء البيان وجميع حقول الأسطر.' });
        return;
    }

    setLoading(true);
    try {
        const entriesCollection = collection(firestore, 'users', user.uid, 'journal-entries');
        await addDoc(entriesCollection, {
            entryDate,
            narration,
            notes,
            rows: rows.map(({id, ...rest}) => ({...rest, debit: parseFloat(rest.debit) || 0, credit: parseFloat(rest.credit) || 0})),
            totalDebit,
            totalCredit,
            status,
            createdAt: serverTimestamp(),
        });
        toast({ title: 'تم الحفظ', description: `تم حفظ القيد كـ ${status} بنجاح.` });
        router.push('/general-ledger/journal-entries');
    } catch (error) {
        console.error("Error saving journal entry: ", error);
        toast({ variant: 'destructive', title: 'خطأ', description: 'حدث خطأ أثناء حفظ القيد.' });
    } finally {
        setLoading(false);
    }

  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>إنشاء قيد يومية جديد</CardTitle>
        <CardDescription>
          املأ النموذج أدناه لتسجيل قيد محاسبي جديد.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="entry-date">تاريخ القيد</Label>
            <Input id="entry-date" type="date" value={entryDate?.toISOString().split('T')[0] || ''} onChange={e => setEntryDate(new Date(e.target.value))} />
          </div>
           <div className="space-y-2 md:col-span-2">
            <Label htmlFor="narration">البيان / الوصف</Label>
            <Input id="narration" placeholder="وصف موجز لعملية القيد" value={narration} onChange={e => setNarration(e.target.value)} />
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40%] min-w-[250px]">الحساب</TableHead>
                <TableHead className="min-w-[120px]">مدين</TableHead>
                <TableHead className="min-w-[120px]">دائن</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Select onValueChange={(value) => handleInputChange(row.id, 'accountId', value)} value={row.accountId}>
                        <SelectTrigger>
                            <SelectValue placeholder="اختر حسابًا" />
                        </SelectTrigger>
                        <SelectContent>
                            {accounts.map(acc => (
                                <SelectItem key={acc.id} value={acc.id}>{acc.code} - {acc.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input type="number" placeholder="0.00" value={row.debit} onChange={e => handleInputChange(row.id, 'debit', e.target.value)} />
                  </TableCell>
                  <TableCell>
                    <Input type="number" placeholder="0.00" value={row.credit} onChange={e => handleInputChange(row.id, 'credit', e.target.value)}/>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveRow(row.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
                <TableRow>
                    <TableCell>الإجمالي</TableCell>
                    <TableCell className="font-mono">{totalDebit.toFixed(2)}</TableCell>
                    <TableCell className="font-mono">{totalCredit.toFixed(2)}</TableCell>
                    <TableCell />
                </TableRow>
                 <TableRow>
                    <TableCell>الفرق</TableCell>
                    <TableCell colSpan={2} className={`font-mono ${difference !== 0 ? 'text-destructive' : 'text-emerald-600'}`}>
                        {difference.toFixed(2)}
                    </TableCell>
                    <TableCell />
                </TableRow>
            </TableFooter>
          </Table>
          </div>
          <Button variant="outline" size="sm" className="mt-4" onClick={handleAddRow}>
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة سطر
          </Button>
        
        <div className="space-y-2">
            <Label htmlFor="notes">ملاحظات إضافية</Label>
            <Textarea id="notes" placeholder="أضف أي ملاحظات حول القيد هنا." value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
      </CardContent>
      <CardFooter className="flex-col sm:flex-row justify-end gap-2">
         <Button variant="outline" onClick={() => handleSave('مسودة')} disabled={loading}>
            {loading ? <Loader2 className='ml-2 h-4 w-4 animate-spin' /> : <Save className="ml-2 h-4 w-4" />}
             حفظ كمسودة
        </Button>
        <Button onClick={() => handleSave('مرحل')} disabled={loading || difference !== 0}>
           {loading ? <Loader2 className='ml-2 h-4 w-4 animate-spin' /> : <Save className="ml-2 h-4 w-4" />}
            ترحيل القيد
        </Button>
      </CardFooter>
    </Card>
  );
}
