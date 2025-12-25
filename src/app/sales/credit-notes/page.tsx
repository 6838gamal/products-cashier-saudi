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
import { collection, onSnapshot, QuerySnapshot, doc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';


interface CreditNote {
  id: string;
  originalInvoiceId: string;
  customerName: string;
  creditNoteDate: any;
  amount: number;
  status: 'مطبق' | 'مفتوح' | 'ملغى';
}

export default function CreditNotesPage() {
  const [creditNotes, setCreditNotes] = useState<CreditNote[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const creditNotesCollection = collection(
        firestore,
        'users',
        user.uid,
        'credit-notes'
      );
      const unsubscribe = onSnapshot(creditNotesCollection, (snapshot: QuerySnapshot) => {
        const notesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as CreditNote[];
        setCreditNotes(notesData);
      });
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleStatusUpdate = async (noteId: string, status: 'مطبق' | 'ملغى') => {
    if (!user || !firestore) return;
    const noteRef = doc(firestore, 'users', user.uid, 'credit-notes', noteId);
    try {
      await updateDoc(noteRef, { status });
      toast({
        title: 'تم التحديث',
        description: `تم تحديث حالة الإشعار إلى "${status}".`,
      });
    } catch (error) {
      console.error('Error updating credit note status: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث حالة الإشعار.',
      });
    }
  };


  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-right">
          <CardTitle>إشعارات دائنة</CardTitle>
          <CardDescription>
            إدارة الإشعارات الدائنة والفواتير المرتجعة.
          </CardDescription>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/sales/credit-notes/new">
             <PlusCircle className="ml-2 h-4 w-4" />
            إضافة إشعار دائن
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم الإشعار</TableHead>
                <TableHead>الفاتورة الأصلية</TableHead>
                <TableHead>العميل</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">المبلغ</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {creditNotes.map(note => (
                <TableRow key={note.id}>
                  <TableCell className="font-medium">{note.id.substring(0,7).toUpperCase()}</TableCell>
                  <TableCell>{note.originalInvoiceId.substring(0,7).toUpperCase()}</TableCell>
                  <TableCell>{note.customerName}</TableCell>
                  <TableCell>{note.creditNoteDate?.toDate().toLocaleDateString('ar-SA')}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        note.status === 'مطبق'
                          ? 'default'
                          : note.status === 'مفتوح'
                          ? 'secondary'
                          : 'destructive'
                      }
                      className={
                        note.status === 'مطبق'
                          ? 'bg-emerald-500/20 text-emerald-700'
                          : note.status === 'مفتوح'
                          ? 'bg-amber-500/20 text-amber-700'
                          : 'bg-red-500/20 text-red-700'
                      }
                    >
                      {note.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{note.amount.toFixed(2)} ر.س.</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                         <DropdownMenuItem asChild>
                           <Link href={`/sales/credit-notes/new`}>عرض</Link>
                        </DropdownMenuItem>
                         <DropdownMenuItem onClick={() => handleStatusUpdate(note.id, 'مطبق')} disabled={note.status !== 'مفتوح'}>
                          تطبيق على فاتورة
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleStatusUpdate(note.id, 'ملغى')} disabled={note.status !== 'مفتوح'}>
                          إلغاء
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
