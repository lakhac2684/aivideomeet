'use server';
/**
 * @fileOverview This file defines a Genkit flow that enhances video generation with a user-provided style image.
 *
 * It takes a text prompt and an optional image URL, and uses an external API to generate a video with the style of the image.
 *
 * @file        enhance-video-with-style.ts
 * @exports   enhanceVideoWithStyle - The main function to trigger the video enhancement flow.
 * @exports   EnhanceVideoWithStyleInput - The input type for the enhanceVideoWithStyle function.
 * @exports   EnhanceVideoWithStyleOutput - The output type for the enhanceVideoWithStyle function.
 */

import {z} from 'genkit';

const EnhanceVideoWithStyleInputSchema = z.object({
  text: z.string().describe('The text prompt for video generation.'),
  link: z
    .string()
    .optional()
    .describe('Optional image URL to guide the video style.'),
});
export type EnhanceVideoWithStyleInput = z.infer<
  typeof EnhanceVideoWithStyleInputSchema
>;

const EnhanceVideoWithStyleOutputSchema = z.object({
  videoUrl: z.string().describe('URL of the generated video.'),
});
export type EnhanceVideoWithStyleOutput = z.infer<
  typeof EnhanceVideoWithStyleOutputSchema
>;

export async function enhanceVideoWithStyle(
  input: EnhanceVideoWithStyleInput
): Promise<EnhanceVideoWithStyleOutput> {
  // Directly call the external API here
  const formData = new FormData();
  formData.append('text', input.text);
  if (input.link) {
    formData.append('link', input.link);
  }
  const res = await fetch('https://sii3.moayman.top/api/veo3.php', {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  return {videoUrl: data.video};
}
