'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Boxes, DollarSign, FileCog } from 'lucide-react';
import Link from 'next/link';

const productActions = [
  {
    href: '/inventory/products-services',
    label: 'المنتجات والخدمات',
    icon: Boxes,
    description: 'إدارة جميع المنتجات والخدمات التي تقدمها.',
  },
  {
    href: '/inventory/price-lists',
    label: 'قوائم الأسعار',
    icon: DollarSign,
    description: 'إنشاء وإدارة قوائم أسعار مختلفة للعملاء.',
  },
  {
    href: '/inventory/product-settings',
    label: 'إعدادات المنتجات',
    icon: FileCog,
    description: 'تكوين الإعدادات الافتراضية للمنتجات الجديدة.',
  },
];

export default function ProductsPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>نظرة عامة على المنتجات</CardTitle>
          <CardDescription>
            إدارة كل ما يتعلق بالمنتجات والخدمات والأسعار.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {productActions.map(action => (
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
