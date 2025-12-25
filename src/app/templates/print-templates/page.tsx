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
import { MoreHorizontal } from 'lucide-react';

const templates = [
  {
    id: 'TPL-PRN-01',
    name: 'قالب الفاتورة القياسي',
    type: 'فاتورة مبيعات',
    lastUpdated: '٢٠٢٤-٠٧-٠١',
  },
  {
    id: 'TPL-PRN-02',
    name: 'قالب عرض السعر الرسمي',
    type: 'عرض سعر',
    lastUpdated: '٢٠٢٤-٠٦-٢٥',
  },
  {
    id: 'TPL-PRN-03',
    name: 'قالب سند القبض',
    type: 'سند قبض',
    lastUpdated: '٢٠٢٤-٠٧-١٠',
  },
  {
    id: 'TPL-PRN-04',
    name: 'قالب فاتورة الشراء',
    type: 'فاتورة شراء',
    lastUpdated: '٢٠٢٤-٠٥-٢٠',
  },
];

export default function PrintTemplatesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>قوالب الطباعة</CardTitle>
        <CardDescription>
          إدارة وتخصيص القوالب المستخدمة لطباعة المستندات المختلفة.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم القالب</TableHead>
                <TableHead>نوع المستند</TableHead>
                <TableHead>آخر تحديث</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.map((template) => (
                <TableRow key={template.id}>
                  <TableCell className="font-medium">{template.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{template.type}</Badge>
                  </TableCell>
                  <TableCell>{template.lastUpdated}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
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
