'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser } from '@/firebase';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  QuerySnapshot,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface CostCenter {
  id: string;
  name: string;
  description: string;
  status: 'نشط' | 'مغلق';
}

export default function CostCentersPage() {
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const centersCollection = collection(
        firestore,
        'users',
        user.uid,
        'cost-centers'
      );
      const unsubscribe = onSnapshot(
        centersCollection,
        (snapshot: QuerySnapshot) => {
          const centersData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as CostCenter[];
          setCostCenters(centersData);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (id: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(
        doc(firestore, 'users', user.uid, 'cost-centers', id)
      );
      toast({
        title: 'تم الحذف',
        description: 'تم حذف مركز التكلفة بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting cost center: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف مركز التكلفة.',
      });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>مراكز التكلفة</CardTitle>
          <CardDescription>
            إدارة وتتبع التكاليف حسب الأقسام أو المشاريع.
          </CardDescription>
        </div>
        <Button asChild>
          <Link href="/general-ledger/cost-centers/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة مركز تكلفة
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الرمز</TableHead>
                <TableHead>اسم المركز</TableHead>
                <TableHead>الوصف</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {costCenters.map(center => (
                <TableRow key={center.id}>
                  <TableCell className="font-medium">
                    {center.id.substring(0, 7).toUpperCase()}
                  </TableCell>
                  <TableCell>{center.name}</TableCell>
                  <TableCell>{center.description}</TableCell>
                  <TableCell>
                    <Badge
                      variant={center.status === 'نشط' ? 'default' : 'destructive'}
                      className={
                        center.status === 'نشط'
                          ? 'bg-emerald-500/20 text-emerald-700'
                          : 'bg-red-500/20 text-red-700'
                      }
                    >
                      {center.status}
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
                          <Link href={`/general-ledger/cost-centers/edit/${center.id}`}>
                            تعديل
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(center.id)}
                        >
                          حذف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
               {costCenters.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={5} className="text-center p-8 text-muted-foreground">
                          لا توجد مراكز تكلفة لعرضها.
                      </TableCell>
                  </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
