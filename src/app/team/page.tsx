import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TeamPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إدارة الفريق</CardTitle>
      </CardHeader>
      <CardContent>
        <p>إدارة أدوار الموظفين وأذوناتهم للتحكم في الوصول إلى الميزات المختلفة.</p>
        <div className="mt-8 flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/20">
            <p className="text-muted-foreground">الميزة قادمة قريبًا.</p>
        </div>
      </CardContent>
    </Card>
  );
}
