import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FilePlus, FileSearch, PlusCircle, ClipboardList } from "lucide-react";
import Link from "next/link";

const quickActions = [
  {
    href: "/sales/invoices/new",
    label: "فاتورة جديدة",
    icon: FilePlus,
    description: "إنشاء فاتورة مبيعات جديدة بسرعة.",
  },
  {
    href: "/sales/quotes/new",
    label: "عرض سعر جديد",
    icon: PlusCircle,
    description: "إنشاء عرض سعر جديد لعميل.",
  },
  {
    href: "/sales/invoices",
    label: "بحث عن فاتورة",
    icon: FileSearch,
    description: "العثور بسرعة على فاتورة موجودة.",
  },
  {
    href: "/sales/quotes",
    label: "عرض الأسعار",
    icon: ClipboardList,
    description: "مراجعة وإدارة عروض الأسعار المرسلة.",
  },
];

export default function SalesPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>نظرة عامة على المبيعات</CardTitle>
          <CardDescription>
            إنشاء وإدارة وتتبع الفواتير وعروض الأسعار ومستندات المبيعات الأخرى.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => (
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
      <Card>
        <CardHeader>
          <CardTitle>إحصائيات المبيعات</CardTitle>
        </CardHeader>
        <CardContent>
        <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/20">
            <p className="text-muted-foreground">الميزة قادمة قريبًا.</p>
        </div>
        </CardContent>
      </Card>
    </div>
  );
}
