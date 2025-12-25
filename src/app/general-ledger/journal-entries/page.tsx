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
import { MoreHorizontal, PlusCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useFirestore, useUser } from '@/firebase';
import { collection, deleteDoc, doc, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface JournalEntry {
    id: string;
    entryDate: any;
    narration: string;
    totalDebit: number;
    status: 'مرحل' | 'مسودة';
}


export default function JournalEntriesPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      setLoading(true);
      const entriesCollection = collection(firestore, 'users', user.uid, 'journal-entries');
      const unsubscribe = onSnapshot(entriesCollection, (snapshot: QuerySnapshot) => {
        const entriesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as JournalEntry[];
        setEntries(entriesData);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching journal entries: ", error);
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (entryId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'journal-entries', entryId));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف القيد اليومي بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting journal entry: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف القيد.',
      });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>قيود اليومية</CardTitle>
          <CardDescription>
            عرض وإدارة جميع قيود اليومية المسجلة.
          </CardDescription>
        </div>
        <Button asChild>
          <Link href="/general-ledger/new-entry">
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة قيد
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم القيد</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>البيان</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">المبلغ (الإجمالي)</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
               {loading ? (
                  <TableRow>
                      <TableCell colSpan={6} className="text-center p-8">
                          <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                          <p className="mt-2">جاري تحميل القيود...</p>
                      </TableCell>
                  </TableRow>
               ) : entries.length > 0 ? (
                entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">{entry.id.substring(0,7).toUpperCase()}</TableCell>
                  <TableCell>{entry.entryDate?.toDate().toLocaleDateString('ar-SA')}</TableCell>
                  <TableCell className="max-w-[300px] truncate">{entry.narration}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        entry.status === 'مرحل' ? 'default' : 'outline'
                      }
                       className={
                          entry.status === 'مرحل'
                            ? 'bg-emerald-500/20 text-emerald-700'
                            : ''
                        }
                    >
                      {entry.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">{entry.totalDebit?.toFixed(2)} ر.س.</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>عرض التفاصيل</DropdownMenuItem>
                        <DropdownMenuItem>تعديل</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(entry.id)}>
                          حذف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
                ))
              ) : (
                   <TableRow>
                      <TableCell colSpan={6} className="text-center p-8 text-muted-foreground">
                          لا توجد قيود يومية لعرضها.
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
