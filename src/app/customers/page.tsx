'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, UserPlus, Contact, Settings } from 'lucide-react';
import Link from 'next/link';

const customerActions = [
  {
    href: '/customers/manage',
    label: 'إدارة العملاء',
    icon: Users,
    description: 'عرض وتعديل بيانات العملاء الحاليين.',
  },
  {
    href: '/customers/new',
    label: 'إضافة عميل جديد',
    icon: UserPlus,
    description: 'إنشاء سجل لعميل جديد في النظام.',
  },
  {
    href: '/customers/contact-list',
    label: 'قائمة الاتصال',
    icon: Contact,
    description: 'الوصول إلى قائمة جهات اتصال العملاء.',
  },
  {
    href: '/customers/settings',
    label: 'إعدادات العميل',
    icon: Settings,
    description: 'تكوين الإعدادات الافتراضية للعملاء.',
  },
];

export default function CustomersPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>نظرة عامة على العملاء</CardTitle>
          <CardDescription>
            إدارة كل ما يتعلق بعملائك من هذا المركز.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {customerActions.map(action => (
              <Card key={action.href}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {action.label}
                  </CardTitle>
                  <action.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground mb-4">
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
