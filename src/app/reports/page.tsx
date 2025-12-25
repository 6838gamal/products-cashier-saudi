'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Bot } from 'lucide-react';
import Link from 'next/link';

const reportTypes = [
  {
    href: '/reports/sales',
    label: 'تقارير المبيعات',
    description: 'تحليل أداء المبيعات، أفضل المنتجات، وأداء فريق المبيعات.',
  },
  {
    href: '/reports/purchases',
    label: 'تقارير المشتريات',
    description: 'تتبع تكاليف المشتريات، أداء الموردين، ودورات الشراء.',
  },
  {
    href: '/reports/general-ledger',
    label: 'تقارير الحسابات العامة',
    description: 'ميزان المراجعة، قائمة الدخل، والميزانية العمومية.',
  },
  {
    href: '/reports/customers',
    label: 'تقارير العملاء',
    description: 'تحليل سلوك العملاء، أفضل العملاء، ومعدلات الاحتفاظ بهم.',
  },
  {
    href: '/reports/inventory',
    label: 'تقارير المخزون',
    description: 'حركة المخزون، تقييم المخزون، والمنتجات بطيئة الحركة.',
  },
  {
    href: '/reports/activity-log',
    label: 'سجل النشاطات',
    description: 'تتبع جميع الإجراءات والتغييرات التي قام بها المستخدمون في النظام.',
  },
];

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>مركز التقارير</CardTitle>
          <CardDescription>
            استكشف، وحلل، وصمم تقارير عملك لاتخاذ قرارات أفضل.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reportTypes.map(report => (
              <Card key={report.href}>
                <CardHeader>
                  <CardTitle className="text-base font-medium flex items-center justify-between">
                    {report.label}
                    <FileText className="h-5 w-5 text-muted-foreground" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 h-12">
                    {report.description}
                  </p>
                  <Button asChild className="w-full">
                    <Link href={report.href}>عرض التقارير</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card className="border-primary/50 border-2">
         <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bot className="text-primary" /> مولد التقارير بالذكاء الاصطناعي</CardTitle>
          <CardDescription>
            لا تجد التقرير الذي تحتاجه؟ صفه للذكاء الاصطناعي وسيقوم بإنشائه لك.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Button asChild>
                <Link href="/reports/ai-generator">
                    الانتقال إلى مولد التقارير
                </Link>
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
