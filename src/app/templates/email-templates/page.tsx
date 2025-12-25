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
    id: 'TPL-EMAIL-01',
    name: 'قالب إرسال فاتورة جديدة',
    type: 'فاتورة مبيعات',
    lastUpdated: '٢٠٢٤-٠٧-٠١',
  },
  {
    id: 'TPL-EMAIL-02',
    name: 'قالب تذكير بدفع فاتورة',
    type: 'تذكير',
    lastUpdated: '٢٠٢٤-٠٦-٢٥',
  },
  {
    id: 'TPL-EMAIL-03',
    name: 'قالب إرسال عرض سعر',
    type: 'عرض سعر',
    lastUpdated: '٢٠٢٤-٠٧-١٠',
  },
  {
    id: 'TPL-EMAIL-04',
    name: 'قالب شكر على الدفع',
    type: 'عام',
    lastUpdated: '٢٠٢٤-٠٥-٢٠',
  },
];

export default function EmailTemplatesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>قوالب البريد الإلكتروني</CardTitle>
        <CardDescription>
          إدارة وتخصيص قوالب البريد الإلكتروني المستخدمة في النظام.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم القالب</TableHead>
                <TableHead>النوع</TableHead>
                <TableHead>آخر تحديث</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.map((template) => (
                <TableRow key={template.id}>
                  <TableCell className="font-medium">{template.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{template.type}</Badge>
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
