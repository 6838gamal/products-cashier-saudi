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
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { PlusCircle, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';

const rules = [
  {
    id: 'RULE-01',
    name: 'إرسال تذكير بالفاتورة قبل الاستحقاق',
    trigger: 'قبل 3 أيام من تاريخ الاستحقاق',
    action: 'إرسال بريد إلكتروني (قالب التذكير)',
    active: true,
  },
  {
    id: 'RULE-02',
    name: 'إرسال إشعار بالفاتورة المتأخرة',
    trigger: 'بعد يوم واحد من تاريخ الاستحقاق',
    action: 'إرسال بريد إلكتروني (قالب المتأخرات)',
    active: true,
  },
  {
    id: 'RULE-03',
    name: 'إرسال شكر بعد الدفع',
    trigger: 'عندما يتم دفع الفاتورة بالكامل',
    action: 'إرسال بريد إلكتروني (قالب الشكر)',
    active: false,
  },
];

export default function AutomationRulesPage() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>قواعد الإرسال الآلي</CardTitle>
          <CardDescription>
            أتمتة إرسال رسائل البريد الإلكتروني والإشعارات بناءً على أحداث معينة.
          </CardDescription>
        </div>
        <Button asChild>
          <Link href="#">
            <PlusCircle className="ml-2 h-4 w-4" />
            إنشاء قاعدة جديدة
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم القاعدة</TableHead>
                <TableHead>الشرط (Trigger)</TableHead>
                <TableHead>الإجراء (Action)</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.map((rule) => (
                <TableRow key={rule.id}>
                  <TableCell className="font-medium">{rule.name}</TableCell>
                  <TableCell>{rule.trigger}</TableCell>
                  <TableCell>{rule.action}</TableCell>
                  <TableCell>
                    <Switch checked={rule.active} />
                  </TableCell>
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
