'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating video ideas based on a text prompt and an optional image URL.
 *
 * It exports:
 * - `generateVideoIdea`: An async function that takes a text prompt and an optional image URL and returns the generated video URL.
 * - `GenerateVideoIdeaInput`: The input type for the `generateVideoIdea` function.
 * - `GenerateVideoIdeaOutput`: The output type for the `generateVideoIdea` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateVideoIdeaInputSchema = z.object({
  text: z.string().describe('The text prompt describing the video idea.'),
  link: z
    .string()
    .optional()
    .describe(
      'Optional image URL to influence the video generation, as a data URI.'
    ),
});
export type GenerateVideoIdeaInput = z.infer<
  typeof GenerateVideoIdeaInputSchema
>;

const GenerateVideoIdeaOutputSchema = z.object({
  videoUrl: z.string().describe('The URL of the generated video.'),
});
export type GenerateVideoIdeaOutput = z.infer<
  typeof GenerateVideoIdeaOutputSchema
>;

export async function generateVideoIdea(
  input: GenerateVideoIdeaInput
): Promise<GenerateVideoIdeaOutput> {
  return generateVideoIdeaFlow(input);
}

const generateVideoIdeaFlow = ai.defineFlow(
  {
    name: 'generateVideoIdeaFlow',
    inputSchema: GenerateVideoIdeaInputSchema,
    outputSchema: GenerateVideoIdeaOutputSchema,
  },
  async input => {
    const formData = new FormData();
    formData.append('text', input.text);
    if (input.link) {
      formData.append('link', input.link);
    }

    try {
      const response = await fetch('https://sii3.moayman.top/api/veo3.php', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `API request failed with status ${response.status}: ${errorText}`
        );
      }

      const result = await response.json();
      const videoUrl = result.video;

      if (!videoUrl || typeof videoUrl !== 'string') {
        throw new Error('API returned an invalid video URL.');
      }

      return {videoUrl};
    } catch (e: any) {
      console.error(`[generateVideoIdeaFlow] Error: ${e.message}`);
      // Re-throw the error to be caught by the client-side form handler
      throw new Error(`Failed to generate video: ${e.message}`);
    }
  }
);
