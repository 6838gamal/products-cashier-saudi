"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  TrendingDown,
  TrendingUp,
  Users,
  Loader2,
} from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, CartesianGrid, XAxis, YAxis, BarChart as RechartsBarChart } from "recharts";
import { useFirestore, useUser } from "@/firebase";
import { collection, onSnapshot, query, where, limit, orderBy, QuerySnapshot } from "firebase/firestore";

interface Invoice {
  id: string;
  customerName: string;
  total: number;
  status: 'مدفوعة' | 'قيد الانتظار' | 'متأخرة' | 'مسودة';
}

interface Expense {
    amount: number;
    status: 'مدفوع' | 'مستحق' | 'مرفوض';
}

interface Customer {
    status: 'نشط' | 'غير نشط';
}

interface ChartData {
    month: string;
    revenue: number;
    expenses: number;
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [activeCustomers, setActiveCustomers] = useState(0);
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);

  const firestore = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    if (user && firestore) {
      setLoading(true);

      // Fetch Invoices for Revenue and Recent Invoices
      const invoicesQuery = query(collection(firestore, 'users', user.uid, 'invoices'), orderBy('createdAt', 'desc'));
      const unsubInvoices = onSnapshot(invoicesQuery, (snapshot: QuerySnapshot) => {
        const invoicesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Invoice));
        const paidInvoices = invoicesData.filter(inv => inv.status === 'مدفوعة');
        const revenue = paidInvoices.reduce((sum, inv) => sum + inv.total, 0);
        setTotalRevenue(revenue);
        setRecentInvoices(invoicesData.slice(0, 5));

         // Process chart data
        const monthlyData: { [key: string]: { revenue: number; expenses: number } } = {};
        const monthNames = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
        
        invoicesData.forEach(inv => {
            if (inv.status === 'مدفوعة' && (inv as any).invoiceDate) {
                const date = (inv as any).invoiceDate.toDate();
                const month = date.getMonth();
                const year = date.getFullYear();
                const key = `${year}-${month}`;
                if (!monthlyData[key]) monthlyData[key] = { revenue: 0, expenses: 0 };
                monthlyData[key].revenue += inv.total;
            }
        });

        // This part would be extended when expenses are fetched
         const formattedChartData = monthNames.map((name, index) => {
             const key = `${new Date().getFullYear()}-${index}`;
             return {
                 month: name,
                 revenue: monthlyData[key]?.revenue || 0,
                 expenses: 0 // Placeholder, will be updated by expenses snapshot
             }
         });
         setChartData(formattedChartData);
      });

      // Fetch Expenses
      const expensesQuery = query(collection(firestore, 'users', user.uid, 'expenses'), where('status', '==', 'مدفوع'));
      const unsubExpenses = onSnapshot(expensesQuery, (snapshot: QuerySnapshot) => {
        const expenses = snapshot.docs.map(doc => doc.data() as Expense);
        const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        setTotalExpenses(total);
      });

      // Fetch Customers
      const customersQuery = query(collection(firestore, 'users', user.uid, 'customers'), where('status', '==', 'نشط'));
      const unsubCustomers = onSnapshot(customersQuery, (snapshot: QuerySnapshot) => {
        setActiveCustomers(snapshot.size);
      });

      setLoading(false);

      return () => {
        unsubInvoices();
        unsubExpenses();
        unsubCustomers();
      };
    }
  }, [user, firestore]);

  const netIncome = totalRevenue - totalExpenses;

  const kpiData = [
    {
      title: "إجمالي الإيرادات",
      value: `${totalRevenue.toFixed(2)} ر.س.`,
      icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: "إجمالي المصروفات",
      value: `${totalExpenses.toFixed(2)} ر.س.`,
      icon: <TrendingDown className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: "صافي الدخل",
      value: `${netIncome.toFixed(2)} ر.س.`,
      icon: <TrendingUp className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: "العملاء النشطون",
      value: `+${activeCustomers}`,
      icon: <Users className="h-4 w-4 text-muted-foreground" />,
    },
  ];

  const chartConfig = {
    revenue: {
      label: "الإيرادات",
      color: "hsl(var(--chart-1))",
    },
    expenses: {
      label: "المصروفات",
      color: "hsl(var(--chart-2))",
    },
  };

  if (loading) {
      return (
          <div className="flex h-screen items-center justify-center">
              <Loader2 className="h-16 w-16 animate-spin" />
          </div>
      )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {kpiData.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
              {kpi.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>الإيرادات مقابل المصروفات</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <RechartsBarChart data={chartData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                />
                <YAxis
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => `${value / 1000}k ر.س.`}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
                <Bar
                  dataKey="expenses"
                  fill="var(--color-expenses)"
                  radius={4}
                />
              </RechartsBarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الفواتير الأخيرة</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الفاتورة</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>العميل</TableHead>
                  <TableHead className="text-right">المبلغ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">
                      {invoice.id.substring(0,7).toUpperCase()}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          invoice.status === "مدفوعة"
                            ? "default"
                            : invoice.status === "قيد الانتظار"
                            ? "secondary"
                            : "destructive"
                        }
                        className={
                          invoice.status === "مدفوعة"
                            ? "bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
                            : invoice.status === "قيد الانتظار"
                            ? "bg-amber-500/20 text-amber-700 hover:bg-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
                            : "bg-red-500/20 text-red-700 hover:bg-red-500/30 dark:bg-red-500/10 dark:text-red-400"
                        }
                      >
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{invoice.customerName}</TableCell>
                    <TableCell className="text-right">
                      {invoice.total.toFixed(2)} ر.س.
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
