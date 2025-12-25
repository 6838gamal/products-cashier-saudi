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

const debitNotes:any[] = [

];

export default function DebitNotesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إشعارات مدينة</CardTitle>
        <CardDescription>
          إنشاء وتتبع الإشعارات المدينة للموردين.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>معرف الإشعار</TableHead>
                <TableHead>الفاتورة الأصلية</TableHead>
                <TableHead>المورد</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">المبلغ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {debitNotes.map(dn => (
                <TableRow key={dn.noteId}>
                  <TableCell className="font-medium">{dn.noteId}</TableCell>
                  <TableCell>{dn.invoiceId}</TableCell>
                  <TableCell>{dn.supplier}</TableCell>
                  <TableCell>{dn.date}</TableCell>
                  <TableCell>
                    <Badge>{dn.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{dn.amount}</TableCell>
                </TableRow>
              ))}
              {debitNotes.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={6} className="text-center p-8 text-muted-foreground">
                          لا توجد إشعارات مدينة لعرضها.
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
