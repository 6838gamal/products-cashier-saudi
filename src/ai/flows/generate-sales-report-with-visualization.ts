'use server';

/**
 * @fileOverview This file contains a Genkit flow that generates a sales report and suggests optimal data visualizations.
 *
 * - generateSalesReportWithVisualization - A function to generate sales reports with visualization suggestions.
 * - GenerateSalesReportWithVisualizationInput - The input type for the generateSalesReportWithVisualization function.
 * - GenerateSalesReportWithVisualizationOutput - The return type for the generateSalesReportWithVisualization function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSalesReportWithVisualizationInputSchema = z.object({
  reportDescription: z
    .string()
    .describe('A description of the sales report to generate.'),
  dataFields: z.array(z.string()).describe('The fields included in the data (e.g., date, product, revenue).'),
  dataSummary: z.string().describe('A summary of the sales data, including key trends and insights.'),
});
export type GenerateSalesReportWithVisualizationInput = z.infer<
  typeof GenerateSalesReportWithVisualizationInputSchema
>;

const GenerateSalesReportWithVisualizationOutputSchema = z.object({
  report: z.string().describe('The generated sales report.'),
  suggestedVisualizations: z.array(z.string()).describe('Suggested visualization types for the report.'),
  reasoning: z.string().describe('The reasoning behind the visualization suggestions.'),
});
export type GenerateSalesReportWithVisualizationOutput = z.infer<
  typeof GenerateSalesReportWithVisualizationOutputSchema
>;

export async function generateSalesReportWithVisualization(
  input: GenerateSalesReportWithVisualizationInput
): Promise<GenerateSalesReportWithVisualizationOutput> {
  return generateSalesReportWithVisualizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSalesReportWithVisualizationPrompt',
  input: {schema: GenerateSalesReportWithVisualizationInputSchema},
  output: {schema: GenerateSalesReportWithVisualizationOutputSchema},
  prompt: `You are an expert sales analyst and data visualization specialist. Generate a sales report based on the user\'s description and suggest the most appropriate visualization types to effectively communicate the data. Provide clear reasoning for each visualization suggestion.

Report Description: {{{reportDescription}}}
Data Fields: {{#each dataFields}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Data Summary: {{{dataSummary}}}

Consider the following visualization types:
- Bar chart
- Line graph
- Pie chart
- Scatter plot
- Table
- Map
- Area chart
`,
});

const generateSalesReportWithVisualizationFlow = ai.defineFlow(
  {
    name: 'generateSalesReportWithVisualizationFlow',
    inputSchema: GenerateSalesReportWithVisualizationInputSchema,
    outputSchema: GenerateSalesReportWithVisualizationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
