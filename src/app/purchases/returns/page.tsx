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

const purchaseReturns:any[] = [
 
];

export default function PurchaseReturnsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>مرتجعات المشتريات</CardTitle>
        <CardDescription>
          تتبع وإدارة المنتجات المرتجعة للموردين.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>معرف المرتجع</TableHead>
                <TableHead>الفاتورة الأصلية</TableHead>
                <TableHead>المورد</TableHead>
                <TableHead>التاريخ</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">المبلغ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchaseReturns.map(pr => (
                <TableRow key={pr.returnId}>
                  <TableCell className="font-medium">{pr.returnId}</TableCell>
                  <TableCell>{pr.invoiceId}</TableCell>
                  <TableCell>{pr.supplier}</TableCell>
                  <TableCell>{pr.date}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        pr.status === 'تم الاسترداد' ? 'default' : 'secondary'
                      }
                    >
                      {pr.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{pr.amount}</TableCell>
                </TableRow>
              ))}
               {purchaseReturns.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={6} className="text-center p-8 text-muted-foreground">
                          لا توجد مرتجعات لعرضها.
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
