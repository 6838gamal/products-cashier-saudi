import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Receipt, RotateCcw, FileMinus, Truck, Wallet, FileCog, Settings } from "lucide-react";
import Link from "next/link";

const purchaseActions = [
  {
    href: "/purchases/invoices",
    label: "فواتير الشراء",
    icon: Receipt,
    description: "إدارة فواتير الموردين والمدفوعات.",
  },
  {
    href: "/purchases/returns",
    label: "مرتجعات المشتريات",
    icon: RotateCcw,
    description: "تتبع وإدارة المنتجات المرتجعة للموردين.",
  },
  {
    href: "/purchases/debit-notes",
    label: "إشعارات مدينة",
    icon: FileMinus,
    description: "إنشاء وتتبع الإشعارات المدينة للموردين.",
  },
  {
    href: "/purchases/suppliers",
    label: "إدارة الموردين",
    icon: Truck,
    description: "عرض وتعديل بيانات الموردين.",
  },
  {
    href: "/purchases/payments",
    label: "مدفوعات الموردين",
    icon: Wallet,
    description: "تسجيل وتتبع المدفوعات للموردين.",
  },
  {
    href: "/purchases/invoice-settings",
    label: "إعدادات فواتير الشراء",
    icon: FileCog,
    description: "تكوين إعدادات فواتير الشراء الافتراضية.",
  },
   {
    href: "/purchases/supplier-settings",
    label: "إعدادات الموردين",
    icon: Settings,
    description: "تكوين إعدادات الموردين الافتراضية.",
  },
];

export default function PurchasesPage() {
  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle>نظرة عامة على المشتريات</CardTitle>
          <CardDescription>
            إدارة كل ما يتعلق بالمشتريات من فواتير وموردين ومدفوعات.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {purchaseActions.map((action) => (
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
