"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  generateFinancialReport,
  type GenerateFinancialReportOutput,
} from "@/ai/flows/generate-financial-report";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Bot, FileText, Loader2, BarChart, Sparkles } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  reportDescription: z
    .string()
    .min(10, "يجب أن يكون الوصف على الأقل 10 أحرف."),
});

export function ReportClient() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateFinancialReportOutput | null>(
    null
  );
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reportDescription: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const reportResult = await generateFinancialReport({
        reportDescription: values.reportDescription,
      });
      setResult(reportResult);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "فشل إنشاء التقرير. يرجى المحاولة مرة أخرى.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot /> مولد التقارير بالذكاء الاصطناعي
            </CardTitle>
            <CardDescription>
              صف التقرير المالي الذي تحتاجه، وسيقوم الذكاء الاصطناعي بإنشائه لك.
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent>
                <FormField
                  control={form.control}
                  name="reportDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>وصف التقرير</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="مثال: 'تقرير مبيعات ربع سنوي للربع الثاني من عام ٢٠٢٤، يوضح الإيرادات حسب فئة المنتج والمنطقة.'"
                          className="min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? (
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="ml-2 h-4 w-4" />
                  )}
                  إنشاء التقرير
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <Card className="min-h-[500px]">
          <CardHeader>
            <CardTitle>التقرير المُنشأ</CardTitle>
            <CardDescription>
              سيظهر التقرير الذي تم إنشاؤه بواسطة الذكاء الاصطناعي هنا.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="flex flex-col items-center justify-center gap-4 py-16">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">
                  جاري إنشاء تقريرك...
                </p>
              </div>
            )}
            {result && (
              <div className="space-y-6">
                <div>
                  <h3 className="flex items-center gap-2 font-semibold mb-2">
                    <FileText className="h-5 w-5 text-primary" />
                    محتوى التقرير
                  </h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none p-4 bg-muted/50 rounded-md whitespace-pre-wrap">
                    {result.report}
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="flex items-center gap-2 font-semibold mb-2">
                    <BarChart className="h-5 w-5 text-primary" />
                    التصور المقترح
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {result.suggestedVisualization}
                  </p>
                </div>
              </div>
            )}
            {!loading && !result && (
              <div className="flex flex-col items-center justify-center gap-4 py-16 border-2 border-dashed border-border rounded-lg">
                <FileText className="h-12 w-12 text-muted-foreground/50" />
                <p className="text-muted-foreground">
                  سيتم عرض تقريرك هنا.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
