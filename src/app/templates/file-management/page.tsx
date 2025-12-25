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
import { UploadCloud, Folder, File, MoreHorizontal } from 'lucide-react';

const files = [
  { name: 'فواتير ٢٠٢٤', type: 'مجلد', size: '١٢.٥ ميجابايت', lastModified: '٢٠٢٤-٠٧-٢٢' },
  { name: 'عقود العملاء', type: 'مجلد', size: '٨.٢ ميجابايت', lastModified: '٢٠٢٤-٠٧-٢٠' },
  { name: 'logo.png', type: 'صورة', size: '١٥٠ كيلوبايت', lastModified: '٢٠٢٤-٠١-١٠' },
  { name: 'شروط الخدمة.pdf', type: 'PDF', size: '٣٠٠ كيلوبايت', lastModified: '٢٠٢٤-٠٣-١٥' },
];

export default function FileManagementPage() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>إدارة الملفات والمستندات</CardTitle>
          <CardDescription>
            تخزين وتنظيم جميع ملفات ومستندات شركتك في مكان واحد.
          </CardDescription>
        </div>
        <Button>
          <UploadCloud className="ml-2 h-4 w-4" />
          رفع ملف
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الاسم</TableHead>
                <TableHead>النوع</TableHead>
                <TableHead>الحجم</TableHead>
                <TableHead>آخر تعديل</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {files.map((file) => (
                <TableRow key={file.name}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {file.type === 'مجلد' ? (
                        <Folder className="h-4 w-4 text-amber-500" />
                      ) : (
                        <File className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="font-medium">{file.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{file.type}</TableCell>
                  <TableCell>{file.size}</TableCell>
                  <TableCell>{file.lastModified}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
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
