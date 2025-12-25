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
import { MoreHorizontal, PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Asset {
  id: string;
  name: string;
  acquisitionDate: any;
  cost: number;
  accumulatedDepreciation: number;
}

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (user && firestore) {
      const assetsCollection = collection(firestore, 'users', user.uid, 'assets');
      const unsubscribe = onSnapshot(
        assetsCollection,
        (snapshot: QuerySnapshot) => {
          const assetsData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Asset[];
          setAssets(assetsData);
        }
      );
      return () => unsubscribe();
    }
  }, [firestore, user]);

  const handleDelete = async (assetId: string) => {
    if (!user || !firestore) return;
    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'assets', assetId));
      toast({
        title: 'تم الحذف',
        description: 'تم حذف الأصل بنجاح.',
      });
    } catch (error) {
      console.error('Error deleting asset: ', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف الأصل.',
      });
    }
  };

  const calculateBookValue = (cost: number, depreciation: number) => {
    return cost - depreciation;
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>إدارة الأصول</CardTitle>
          <CardDescription>
            تتبع أصول الشركة الثابتة، الإهلاك، والقيمة الدفترية.
          </CardDescription>
        </div>
        <Button asChild>
          <Link href="/general-ledger/assets/new">
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة أصل
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رمز الأصل</TableHead>
                <TableHead>اسم الأصل</TableHead>
                <TableHead>تاريخ الاقتناء</TableHead>
                <TableHead>التكلفة</TableHead>
                <TableHead>الإهلاك المتراكم</TableHead>
                <TableHead className="text-right">القيمة الدفترية</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assets.map(asset => (
                <TableRow key={asset.id}>
                  <TableCell className="font-medium">
                    {asset.id.substring(0, 7).toUpperCase()}
                  </TableCell>
                  <TableCell>{asset.name}</TableCell>
                  <TableCell>
                    {asset.acquisitionDate?.toDate().toLocaleDateString('ar-SA')}
                  </TableCell>
                  <TableCell className="font-mono">{asset.cost?.toFixed(2)} ر.س.</TableCell>
                  <TableCell className="font-mono">
                    {asset.accumulatedDepreciation?.toFixed(2)} ر.س.
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {calculateBookValue(
                      asset.cost,
                      asset.accumulatedDepreciation
                    ).toFixed(2)}{' '}
                    ر.س.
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
                          <Link
                            href={`/general-ledger/assets/edit/${asset.id}`}
                          >
                            تعديل
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(asset.id)}
                        >
                          <Trash2 className="h-4 w-4 ml-2" />
                          حذف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {assets.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={7} className="text-center p-8 text-muted-foreground">
                          لا توجد أصول لعرضها.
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
