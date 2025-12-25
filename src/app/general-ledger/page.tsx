'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookText, PlusCircle, Library, Building, Archive, Settings } from 'lucide-react';
import Link from 'next/link';

const generalLedgerActions = [
  {
    href: '/general-ledger/journal-entries',
    label: 'القيود اليومية',
    icon: BookText,
    description: 'عرض وإدارة جميع قيود اليومية.',
  },
  {
    href: '/general-ledger/new-entry',
    label: 'إضافة قيد',
    icon: PlusCircle,
    description: 'إنشاء قيد يومية جديد.',
  },
  {
    href: '/general-ledger/chart-of-accounts',
    label: 'دليل الحسابات',
    icon: Library,
    description: 'إدارة شجرة الحسابات الخاصة بك.',
  },
  {
    href: '/general-ledger/cost-centers',
    label: 'مراكز التكلفة',
    icon: Building,
    description: 'تتبع التكاليف حسب الأقسام أو المشاريع.',
  },
  {
    href: '/general-ledger/assets',
    label: 'الأصول',
    icon: Archive,
    description: 'إدارة وتتبع أصول الشركة الثابتة.',
  },
  {
    href: '/general-ledger/settings',
    label: 'إعدادات الحسابات العامة',
    icon: Settings,
    description: 'تكوين الإعدادات الخاصة بدفتر الأستاذ العام.',
  },
];

export default function GeneralLedgerPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>نظرة عامة على الحسابات العامة</CardTitle>
          <CardDescription>
            إدارة شجرة الحسابات، قيود اليومية، والبيانات المالية.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {generalLedgerActions.map(action => (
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
