'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, UserCog, Settings } from 'lucide-react';
import Link from 'next/link';

const employeeActions = [
  {
    href: '/employees/manage',
    label: 'إدارة الموظفين',
    icon: Users,
    description: 'عرض وتعديل بيانات الموظفين.',
  },
  {
    href: '/employees/roles',
    label: 'إدارة أدوار الموظفين',
    icon: UserCog,
    description: 'تحديد صلاحيات وأدوار الموظفين.',
  },
  {
    href: '/employees/settings',
    label: 'إعدادات الموظفين',
    icon: Settings,
    description: 'تكوين الإعدادات العامة للموظفين والموارد البشرية.',
  },
];

export default function EmployeesPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>نظرة عامة على الموظفين</CardTitle>
          <CardDescription>
            إدارة كل ما يتعلق بالموظفين والأدوار والإعدادات.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {employeeActions.map(action => (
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
