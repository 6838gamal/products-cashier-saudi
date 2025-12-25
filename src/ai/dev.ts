import { config } from 'dotenv';
config();

import '@/ai/flows/generate-financial-report.ts';
import '@/ai/flows/suggest-optimal-visualizations.ts';
import '@/ai/flows/generate-sales-report-with-visualization.ts';