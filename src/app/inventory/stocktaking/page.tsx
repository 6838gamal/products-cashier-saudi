'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useFirestore, useUser } from '@/firebase';
import { collection, deleteDoc, doc, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface Stocktake {
    id: string;
    warehouseName: string;
    date: any;
    status: 'مكتمل' | 'قيد التنفيذ' | 'مجدول';
}

export default function StocktakingPage() {
  const [stocktakes, setStocktakes] = useState<Stocktake[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
        const stocktakesCollection = collection(firestore, 'users', user.uid, 'stocktakes');
        const unsubscribe = onSnapshot(stocktakesCollection, (snapshot: QuerySnapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            })) as Stocktake[];
            setStocktakes(data);
        });
        return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (id: string) => {
    if (!user || !firestore) return;
    try {
        await deleteDoc(doc(firestore, 'users', user.uid, 'stocktakes', id));
        toast({
            title: 'تم الحذف',
            description: 'تم حذف عملية الجرد بنجاح.',
        });
    } catch (error) {
        console.error('Error deleting stocktake: ', error);
        toast({
            variant: 'destructive',
            title: 'خطأ',
            description: 'حدث خطأ أثناء حذف عملية الجرد.',
        });
    }
  };
    
  return (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>إدارة الجرد</CardTitle>
                <CardDescription>تنظيم وتنفيذ عمليات الجرد الدوري للمخزون.</CardDescription>
            </div>
            <Button asChild>
                <Link href="/inventory/stocktaking/new">
                    <PlusCircle className="ml-2 h-4 w-4" />
                    بدء جرد جديد
                </Link>
            </Button>
        </CardHeader>
        <CardContent>
            <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>معرف الجرد</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>المستودع</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {stocktakes.map(st => (
                    <TableRow key={st.id}>
                        <TableCell className="font-medium">{st.id.substring(0,7).toUpperCase()}</TableCell>
                        <TableCell>{st.date?.toDate().toLocaleDateString('ar-SA')}</TableCell>
                        <TableCell>{st.warehouseName}</TableCell>
                        <TableCell>
                            <Badge
                                variant={
                                    st.status === 'مكتمل' ? 'default' : 
                                    st.status === 'قيد التنفيذ' ? 'secondary' : 'outline'
                                }
                                 className={
                                    st.status === 'مكتمل'
                                    ? 'bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30'
                                    : st.status === 'قيد التنفيذ'
                                    ? 'bg-amber-500/20 text-amber-700 hover:bg-amber-500/30'
                                    : 'bg-blue-500/20 text-blue-700 hover:bg-blue-500/30'
                                }
                            >
                                {st.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                    <Link href={`/inventory/stocktaking/edit/${st.id}`}>عرض التفاصيل</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem>طباعة تقرير الفروقات</DropdownMenuItem>
                                 <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(st.id)}>حذف</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
        </CardContent>
    </Card>
  );
}

