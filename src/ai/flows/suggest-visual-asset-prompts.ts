'use server';
/**
 * @fileOverview A Genkit flow that generates textual prompts for visual assets
 *               for a tri-fold brochure promoting E-Governance, based on provided
 *               brochure content and design style.
 *
 * - suggestVisualAssetPrompts - A function that handles the visual asset prompt suggestion process.
 * - SuggestVisualAssetPromptsInput - The input type for the suggestVisualAssetPrompts function.
 * - SuggestVisualAssetPromptsOutput - The return type for the suggestVisualAssetPrompts function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input Schema
const SuggestVisualAssetPromptsInputSchema = z.object({
  leftPanelContent: z.string().describe("Description of the content for the brochure's left panel."),
  middlePanelContent: z.string().describe("Description of the content for the brochure's middle panel."),
  rightPanelContent: z.string().describe("Description of the content for the brochure's right panel."),
  colorPalette: z.string().describe("Color palette guidelines for the brochure visuals."),
  typography: z.string().describe("Typography guidelines for the brochure visuals."),
  iconography: z.string().describe("Iconography style guidelines for the brochure visuals."),
  layoutRules: z.string().describe("Layout rules for the brochure design."),
  imageryStyle: z.string().describe("General imagery style guidelines for the brochure."),
  tone: z.string().describe("Overall tone for the brochure design."),
  negativePrompt: z.string().describe("Negative prompt guidelines to avoid certain visual elements.")
});

export type SuggestVisualAssetPromptsInput = z.infer<typeof SuggestVisualAssetPromptsInputSchema>;

// Output Schema
const SuggestVisualAssetPromptsOutputSchema = z.object({
  prompts: z.array(z.string()).describe("A list of textual prompts for visual assets like illustrations, icons, or background images.")
});

export type SuggestVisualAssetPromptsOutput = z.infer<typeof SuggestVisualAssetPromptsOutputSchema>;

// Wrapper function
export async function suggestVisualAssetPrompts(
  input: SuggestVisualAssetPromptsInput
): Promise<SuggestVisualAssetPromptsOutput> {
  return suggestVisualAssetPromptsFlow(input);
}

// Prompt definition
const visualAssetPrompt = ai.definePrompt({
  name: 'visualAssetPrompt',
  input: { schema: SuggestVisualAssetPromptsInputSchema },
  output: { schema: SuggestVisualAssetPromptsOutputSchema },
  prompt: `You are an AI assistant specialized in generating textual prompts for visual assets for marketing materials, specifically a tri-fold brochure promoting an E-Governance Portal. Your goal is to create descriptive, actionable prompts that align with the specified design guidelines and brochure content.

The brochure has a clean, professional, and corporate layout, using a blue, green, and white color palette.

Here is the content breakdown for each panel of the brochure:

--- Left Panel Content ---
{{{leftPanelContent}}}

--- Middle Panel Content ---
{{{middlePanelContent}}}

--- Right Panel Content ---
{{{rightPanelContent}}}

--- Design Style Guidelines ---
Color Palette: {{{colorPalette}}}
Typography: {{{typography}}}
Iconography: {{{iconography}}}
Layout Rules: {{{layoutRules}}}
Imagery Style: {{{imageryStyle}}}
Tone: {{{tone}}}

--- Negative Prompt ---
Avoid visuals that relate to: {{{negativePrompt}}}

Based on the content and style guidelines provided, generate a list of distinct textual prompts for visual assets (illustrations, icons, background images, UI mockups, etc.) that would be suitable for this brochure. Each prompt should be highly descriptive and clearly indicate the type of visual asset. Ensure the prompts align with the specified color palette, iconography, imagery style, and overall tone.

Examples of desired prompts:
- 'Illustration of a laptop and mobile device showing a clean dashboard UI in blue and green tones.'
- 'Vector icon of a document with a checkmark, rounded and minimal, in green color.'
- 'Background image of a modern government building with a national flag, bright and neutral lighting.'
- 'Stylized illustration of diverse people interacting with digital devices in front of a civic building, using the specified color palette.'
- 'Set of 4 minimal icons for a step-by-step process: Register, Choose Service, Submit, Receive, using blue/green color coding and consistent stroke width.'
- 'Close-up of a laptop screen displaying a clean E-Governance portal interface with icons for permits, documents, announcements, and feedback, using the specified color palette.'

Generate at least one visual asset prompt for each panel (Left, Middle, Right) and other general prompts as needed.
`
});

// Flow definition
const suggestVisualAssetPromptsFlow = ai.defineFlow(
  {
    name: 'suggestVisualAssetPromptsFlow',
    inputSchema: SuggestVisualAssetPromptsInputSchema,
    outputSchema: SuggestVisualAssetPromptsOutputSchema,
  },
  async (input) => {
    const { output } = await visualAssetPrompt(input);
    return output!;
  }
);
