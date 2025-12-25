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

const supplierPayments:any[] = [
 
];

export default function SupplierPaymentsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>مدفوعات الموردين</CardTitle>
        <CardDescription>تسجيل وتتبع المدفوعات للموردين.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>معرف الدفعة</TableHead>
                <TableHead>فاتورة الشراء</TableHead>
                <TableHead>المورد</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">المبلغ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {supplierPayments.map(payment => (
                <TableRow key={payment.paymentId}>
                  <TableCell className="font-medium">
                    {payment.paymentId}
                  </TableCell>
                  <TableCell>{payment.invoiceId}</TableCell>
                  <TableCell>{payment.supplier}</TableCell>
                  <TableCell>{payment.date}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        payment.status === 'مكتمل' ? 'default' : 'secondary'
                      }
                    >
                      {payment.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{payment.amount}</TableCell>
                </TableRow>
              ))}
               {supplierPayments.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={6} className="text-center p-8 text-muted-foreground">
                          لا توجد مدفوعات لعرضها.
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
