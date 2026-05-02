'use server';
/**
 * @fileOverview A Genkit flow for generating professional and civic-focused textual content
 * for a tri-fold brochure promoting an E-Governance Portal.
 *
 * - generateBrochureContent - A function that handles the brochure content generation process.
 * - GenerateBrochureContentInput - The input type for the generateBrochureContent function.
 * - GenerateBrochureContentOutput - The return type for the generateBrochureContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBrochureContentInputSchema = z.object({
  portalMission: z
    .string()
    .describe('The mission statement or core purpose of the E-Governance Portal.'),
});
export type GenerateBrochureContentInput = z.infer<
  typeof GenerateBrochureContentInputSchema
>;

const GenerateBrochureContentOutputSchema = z.object({
  leftPanel: z.object({
    title: z
      .string()
      .describe(
        'Title for the left panel, e.g., "Building a Smart, Transparent, and People-Centered Local Government"'
      ),
    shortDescription: z
      .string()
      .describe(
        'Short paragraph explaining a digital platform improving citizen-government interaction.'
      ),
    benefitsForEveryone: z
      .array(
        z.object({
          category: z.string().describe('Category of benefit, e.g., "For Citizens"'),
          description: z
            .string()
            .describe('Description of the benefit, e.g., "easy access to services"'),
        })
      )
      .describe('List of benefits for different user groups.'),
    bottomIllustrationDescription: z
      .string()
      .describe(
        'Description for the bottom illustration, e.g., "Illustration of diverse people using devices in front of a government building with a flag."'
      ),
  }),
  middlePanel: z.object({
    header: z
      .string()
      .describe('Header for the middle panel, e.g., "Key Features"'),
    keyFeatures: z
      .array(z.string())
      .describe(
        'List of key features, e.g., "Online Applications", "Public Announcements".'
      ),
    howItWorksSteps: z
      .array(
        z.object({
          step: z.string().describe('Step number or title, e.g., "Register"'),
          description: z
            .string()
            .describe('Short description of the step, e.g., "Create an account on the portal."'),
        })
      )
      .describe('List of steps for how the portal works.'),
    contactInfoSection: z
      .string()
      .describe('Placeholder text for contact information and QR code section.'),
  }),
  rightPanel: z.object({
    largeTitle: z
      .string()
      .describe('Large bold title for the right panel, e.g., "E-Governance Portal"'),
    subtitle: z
      .string()
      .describe(
        'Subtitle for the right panel, e.g., "Enhancing Transparency and Accessibility in Local Government Transactions"'
      ),
    backgroundIllustrationDescription: z
      .string()
      .describe(
        'Description for the background image, e.g., "Background image of a government building with palm trees and a national flag."'
      ),
    foregroundIllustrationDescription: z
      .string()
      .describe(
        'Description for the foreground image, e.g., "Foreground: laptop showing portal interface (permits, documents, announcements, feedback icons)."'
      ),
    bottomIconsLabels: z
      .array(z.string())
      .describe('Labels for bottom icons, e.g., "Transparency", "Accessibility", "Accountability".'),
  }),
});
export type GenerateBrochureContentOutput = z.infer<
  typeof GenerateBrochureContentOutputSchema
>;

export async function generateBrochureContent(
  input: GenerateBrochureContentInput
): Promise<GenerateBrochureContentOutput> {
  return generateBrochureContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateBrochureContentPrompt',
  input: {schema: GenerateBrochureContentInputSchema},
  output: {schema: GenerateBrochureContentOutputSchema},
  prompt: `You are a professional marketing copywriter specializing in civic and government communication. Your task is to generate compelling, professional, and civic-focused textual content for a tri-fold brochure promoting an E-Governance Portal. The content should be smart, transparent, and people-centered.

Your primary goal is to leverage the portal's mission to create panel-specific text for titles, benefits, features, steps, and descriptions. Ensure the tone is always trustworthy, accessible, and highlights the portal's value to citizens and government officials.

The E-Governance Portal's mission is: {{{portalMission}}}

Generate the content structured as a JSON object, adhering strictly to the following schema and providing creative, concise, and engaging text for each field. Pay close attention to the descriptions for each field to ensure appropriate content and length. The response should be a complete JSON object.

Left panel:
- Title: "Building a Smart, Transparent, and People-Centered Local Government"
- Short paragraph explaining a digital platform improving citizen-government interaction
- Section titled “Benefits for Everyone” with three categories:
  - For Citizens (easy access to services)
  - For Government Officials (efficient processing)
  - For the Community (transparency and participation)
- Bottom illustration of diverse people using devices in front of a government building with a flag

Middle panel:
- Header: “Key Features”
- Icon-based bullet points: Online Applications, Public Announcements, Document Requests, Feedback & Inquiries, Secure & Transparent
- Section “How It Works” with 4 steps using icons: Register, Choose a Service, Submit & Track, Receive
- Bottom section with contact info and a QR code

Right panel:
- Large bold title: “E-Governance Portal”
- Subtitle: “Enhancing Transparency and Accessibility in Local Government Transactions”
- Background image of a government building with palm trees and a national flag
- Foreground: laptop showing portal interface (permits, documents, announcements, feedback icons)
- Bottom icons with labels: Transparency, Accessibility, Accountability
`,
});

const generateBrochureContentFlow = ai.defineFlow(
  {
    name: 'generateBrochureContentFlow',
    inputSchema: GenerateBrochureContentInputSchema,
    outputSchema: GenerateBrochureContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
