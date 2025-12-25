'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, FileText, Mail, FileCheck2, FolderKanban, Repeat } from 'lucide-react';
import Link from 'next/link';

const templateActions = [
  {
    href: '/templates/print-templates',
    label: 'قوالب للطباعة',
    icon: Printer,
    description: 'تخصيص قوالب طباعة الفواتير وعروض الأسعار.',
  },
  {
    href: '/templates/invoice-templates',
    label: 'قوالب الفواتير الجاهزة',
    icon: FileText,
    description: 'اختر من بين تصميمات فواتير جاهزة للاستخدام.',
  },
  {
    href: '/templates/email-templates',
    label: 'قوالب البريد الإلكتروني',
    icon: Mail,
    description: 'إدارة محتوى الرسائل التي يتم إرسالها للعملاء.',
  },
  {
    href: '/templates/terms-conditions',
    label: 'الشروط والأحكام',
    icon: FileCheck2,
    description: 'تحديد نصوص الشروط والأحكام للمستندات.',
  },
  {
    href: '/templates/file-management',
    label: 'إدارة الملفات والمستندات',
    icon: FolderKanban,
    description: 'تخزين وتنظيم جميع ملفات ومستندات شركتك.',
  },
  {
    href: '/templates/automation-rules',
    label: 'قواعد الإرسال الآلي',
    icon: Repeat,
    description: 'أتمتة إرسال التذكيرات والإشعارات للعملاء.',
  },
];

export default function TemplatesPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>إدارة القوالب</CardTitle>
          <CardDescription>
            تخصيص وتوحيد المستندات والرسائل والتفاعلات لتعزيز علامتك التجارية.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {templateActions.map(action => (
              <Card key={action.href}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {action.label}
                  </CardTitle>
                  <action.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground mb-4 h-10">
                    {action.description}
                  </p>
                  <Button asChild size="sm" className="w-full">
                    <Link href={action.href}>اذهب</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
