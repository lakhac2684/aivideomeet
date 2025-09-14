# **App Name**: VividVerse

## Core Features:

- Text Input: Allow users to enter a text prompt describing the desired video.
- Image URL Input: Allow users to optionally enter an image URL to influence the video generation.
- Video Generation Request: Send the text prompt and image URL (if provided) to the `https://sii3.moayman.top/api/veo3.php` API to generate the video. Show a 'Generating...' message while awaiting response.
- Video Display: Display the returned video from the API in a `<video controls>` element on the page.
- AI Video Style Tool: The AI uses the provided image to inject fine-grained style control into the generated video.

## Style Guidelines:

- Background color: Off-white (#F2F0EB) to provide a neutral backdrop.
- Primary color: Soft blue (#77B5FE) to evoke calmness and trust in the AI.
- Accent color: Warm orange (#F9A03F) to draw attention to the 'Generate Video' button and important interactive elements.
- Headline font: 'Space Grotesk' sans-serif for a modern, techy, but still accessible feel; body: 'Inter' sans-serif for readability.
- Clean, centered layout to focus the user's attention on the core functionality.
- Subtle loading animations while the video is being generated to provide feedback to the user.