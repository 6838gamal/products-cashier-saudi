'use server';

/**
 * @fileOverview A financial report generation AI agent.
 *
 * - generateFinancialReport - A function that handles the financial report generation process.
 * - GenerateFinancialReportInput - The input type for the generateFinancialReport function.
 * - GenerateFinancialReportOutput - The return type for the generateFinancialReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFinancialReportInputSchema = z.object({
  reportDescription: z
    .string()
    .describe('The description of the financial report to generate.'),
});
export type GenerateFinancialReportInput = z.infer<
  typeof GenerateFinancialReportInputSchema
>;

const GenerateFinancialReportOutputSchema = z.object({
  report: z.string().describe('The generated financial report.'),
  suggestedVisualization: z
    .string()
    .describe(
      'A suggestion for the optimal visualization (chart, graph, etc.) for the report.'
    ),
});
export type GenerateFinancialReportOutput = z.infer<
  typeof GenerateFinancialReportOutputSchema
>;

export async function generateFinancialReport(
  input: GenerateFinancialReportInput
): Promise<GenerateFinancialReportOutput> {
  return generateFinancialReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFinancialReportPrompt',
  input: {schema: GenerateFinancialReportInputSchema},
  output: {schema: GenerateFinancialReportOutputSchema},
  prompt: `You are an expert financial analyst. Generate a financial report based on the user's description. Also, suggest the optimal visualization (chart, graph, etc.) for the report.

Description: {{{reportDescription}}}`,
});

const generateFinancialReportFlow = ai.defineFlow(
  {
    name: 'generateFinancialReportFlow',
    inputSchema: GenerateFinancialReportInputSchema,
    outputSchema: GenerateFinancialReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
