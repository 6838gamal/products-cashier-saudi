'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileSignature, Warehouse, ClipboardCheck, Settings } from 'lucide-react';
import Link from 'next/link';

const inventoryActions = [
  {
    href: '/inventory/warehouse-receipts',
    label: 'إدارة الإذون المخزنية',
    icon: FileSignature,
    description: 'تتبع استلام وصرف البضائع من المستودعات.',
  },
  {
    href: '/inventory/warehouses',
    label: 'المستودعات',
    icon: Warehouse,
    description: 'إدارة مواقع المستودعات وتتبع المخزون فيها.',
  },
    {
    href: '/inventory/stocktaking',
    label: 'إدارة الجرد',
    icon: ClipboardCheck,
    description: 'تنظيم وتنفيذ عمليات الجرد الدوري للمخزون.',
  },
  {
    href: '/inventory/settings',
    label: 'إعدادات المخزون',
    icon: Settings,
    description: 'تكوين الإعدادات العامة لنظام المخزون.',
  },
];

export default function InventoryPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>نظرة عامة على المخزون</CardTitle>
          <CardDescription>
            إدارة كل ما يتعلق بالمخزون من مستودعات وجرد.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {inventoryActions.map(action => (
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
