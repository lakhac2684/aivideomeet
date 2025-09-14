
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Film, Image as ImageIcon, Loader2, Wand2, Link as LinkIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { generateVideoIdea } from "@/ai/flows/generate-video-idea";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  text: z.string().min(1, { message: "A video idea is required." }),
  image: z.any().optional(),
});

export function VideoGenerator() {
  const [isLoading, setIsLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: "",
      image: undefined,
    },
  });

  const imageRef = form.register("image");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setVideoUrl(null);

    let imageAsDataUrl: string | undefined = undefined;
    const imageFile = values.image?.[0];

    if (imageFile) {
      if (!(imageFile instanceof File)) {
        toast({
          title: "Invalid File",
          description: "Please select a valid image file.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      const reader = new FileReader();
      reader.readAsDataURL(imageFile);
      await new Promise<void>((resolve, reject) => {
        reader.onload = () => {
          imageAsDataUrl = reader.result as string;
          resolve();
        };
        reader.onerror = (error) => {
          toast({
            title: "Error Reading File",
            description: "There was a problem reading your image file.",
            variant: "destructive",
          });
          reject(error);
        };
      });
    }

    try {
      const result = await generateVideoIdea({
        text: values.text,
        link: imageAsDataUrl,
      });

      if (result && result.videoUrl) {
        setVideoUrl(result.videoUrl);
      } else {
        throw new Error("The API did not return a valid video URL.");
      }
    } catch (error) {
      console.error("Video generation failed:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to generate video. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-2xl space-y-8">
        <header className="text-center">
          <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-gray-900">
            VividVerse
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Turn your ideas into stunning videos with AI.
          </p>
        </header>

        <Card className="w-full shadow-lg border-gray-200">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <Wand2 className="h-6 w-6 text-primary" />
              Create Your Video
            </CardTitle>
            <CardDescription>
              Describe your idea and optionally provide an image to guide the style.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="text"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Video Idea</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Film className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input
                            placeholder="e.g., A futuristic city with flying cars"
                            className="pl-10"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">
                        Reference Image (Optional)
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input
                            type="file"
                            accept="image/*"
                            className="pl-10 file:text-sm file:font-medium file:text-primary file:cursor-pointer"
                            {...imageRef}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full font-bold text-lg py-6 bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Generate Video"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {isLoading && (
          <div className="text-center p-8 rounded-lg">
            <div className="flex justify-center items-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
            <p className="text-muted-foreground mt-4 font-medium text-lg">
              Generating your masterpiece... this can take a minute.
            </p>
          </div>
        )}

        {videoUrl && (
          <Card className="mt-8 shadow-lg border-gray-200">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">
                Your Video is Ready!
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                <video
                  key={videoUrl}
                  controls
                  playsInline
                  autoPlay
                  loop
                  className="w-full h-full object-contain"
                  src={videoUrl}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              <div className="mt-4 p-4 bg-gray-100 rounded-md">
                <h3 className="text-sm font-semibold text-gray-800 flex items-center">
                  <LinkIcon className="h-4 w-4 mr-2" />
                  Final Video Link
                </h3>
                <a
                  href={videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 text-sm text-primary break-all hover:underline"
                >
                  {videoUrl}
                </a>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
