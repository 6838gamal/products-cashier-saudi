'use server';

/**
 * @fileOverview This file contains a Genkit flow that suggests optimal visualizations (charts, graphs) for given data.
 *
 * - suggestOptimalVisualizations - A function that suggests visualizations for data.
 * - SuggestOptimalVisualizationsInput - The input type for the suggestOptimalVisualizations function.
 * - SuggestOptimalVisualizationsOutput - The return type for the suggestOptimalVisualizations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalVisualizationsInputSchema = z.object({
  reportType: z.string().describe('The type of report being generated (e.g., sales report, expense report).'),
  dataFields: z.array(z.string()).describe('The fields included in the data (e.g., date, amount, category).'),
  dataSummary: z.string().describe('A summary of the data to be visualized, including key trends and insights.'),
});
export type SuggestOptimalVisualizationsInput = z.infer<typeof SuggestOptimalVisualizationsInputSchema>;

const SuggestOptimalVisualizationsOutputSchema = z.object({
  suggestedVisualizations: z.array(z.string()).describe('An array of suggested visualization types (e.g., bar chart, line graph, pie chart).'),
  reasoning: z.string().describe('The reasoning behind the visualization suggestions.'),
});
export type SuggestOptimalVisualizationsOutput = z.infer<typeof SuggestOptimalVisualizationsOutputSchema>;

export async function suggestOptimalVisualizations(
  input: SuggestOptimalVisualizationsInput
): Promise<SuggestOptimalVisualizationsOutput> {
  return suggestOptimalVisualizationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalVisualizationsPrompt',
  input: {schema: SuggestOptimalVisualizationsInputSchema},
  output: {schema: SuggestOptimalVisualizationsOutputSchema},
  prompt: `You are an expert in data visualization. Given the following report type, data fields, and data summary, suggest the most appropriate visualization types to effectively communicate the data.

Report Type: {{{reportType}}}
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

Suggest the most suitable visualization types and explain your reasoning.
`,
});

const suggestOptimalVisualizationsFlow = ai.defineFlow(
  {
    name: 'suggestOptimalVisualizationsFlow',
    inputSchema: SuggestOptimalVisualizationsInputSchema,
    outputSchema: SuggestOptimalVisualizationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
