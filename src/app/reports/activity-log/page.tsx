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
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser } from '@/firebase';
import { collection, onSnapshot, query, orderBy, QuerySnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface ActivityLog {
  id: string;
  timestamp: any;
  userEmail: string;
  action: string;
  details: string;
}

export default function ActivityLogPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const firestore = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    if (user && firestore) {
      setLoading(true);
      const logsCollection = collection(firestore, 'users', user.uid, 'activity-logs');
      const q = query(logsCollection, orderBy('timestamp', 'desc'));
      
      const unsubscribe = onSnapshot(q, (snapshot: QuerySnapshot) => {
        const logsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as ActivityLog[];
        setLogs(logsData);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching activity logs: ", error);
        setLoading(false);
      });

      return () => unsubscribe();
    }
  }, [firestore, user]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>سجل النشاطات</CardTitle>
        <CardDescription>
          تتبع جميع الإجراءات والتغييرات التي تمت في النظام.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>التوقيت</TableHead>
                <TableHead>المستخدم</TableHead>
                <TableHead>الإجراء</TableHead>
                <TableHead>التفاصيل</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                   <TableRow>
                      <TableCell colSpan={4} className="text-center p-8">
                          <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                          <p className="mt-2">جاري تحميل السجل...</p>
                      </TableCell>
                  </TableRow>
              ) : logs.length > 0 ? (
                  logs.map(log => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-xs">
                    {log.timestamp?.toDate().toLocaleString('ar-SA')}
                  </TableCell>
                  <TableCell className="font-medium">{log.userEmail}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{log.action}</Badge>
                  </TableCell>
                  <TableCell>{log.details}</TableCell>
                </TableRow>
              ))
              ) : (
                  <TableRow>
                      <TableCell colSpan={4} className="text-center p-8 text-muted-foreground">
                          لا توجد نشاطات مسجلة لعرضها.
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
