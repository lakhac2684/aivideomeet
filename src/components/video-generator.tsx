
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Film, Image as ImageIcon, Loader2, Wand2, TextIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateVideoIdea } from "@/ai/flows/generate-video-idea";
import { useToast } from "@/hooks/use-toast";

const imageToVideoSchema = z.object({
  text: z.string().min(1, { message: "A video idea is required." }),
  image: z.any().refine(files => files?.length > 0, 'An image is required.'),
});

const textToVideoSchema = z.object({
  text: z.string().min(1, { message: "A video idea is required." }),
});

export function VideoGenerator() {
  const [isLoading, setIsLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const imageForm = useForm<z.infer<typeof imageToVideoSchema>>({
    resolver: zodResolver(imageToVideoSchema),
    defaultValues: {
      text: "",
      image: undefined,
    },
  });

  const textForm = useForm<z.infer<typeof textToVideoSchema>>({
    resolver: zodResolver(textToVideoSchema),
    defaultValues: {
      text: "",
    },
  });

  const imageRef = imageForm.register("image");

  async function onSubmit(values: { text: string; image?: FileList }) {
    setIsLoading(true);
    setVideoUrl(null);

    let imageAsDataUrl: string | undefined = undefined;
    const imageFile = values.image?.[0];

    if (imageFile) {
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

      if (result?.videoUrl) {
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
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-2xl space-y-8">
        <header className="text-center">
          <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            VividVerse
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            image to video ai
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            Made by - @Meetsehgal
          </p>
        </header>

        <Card className="w-full shadow-2xl border-border bg-card">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <Wand2 className="h-6 w-6 text-primary" />
              Create Your Video
            </CardTitle>
            <CardDescription>
              Choose your generation method and bring your ideas to life.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="image-to-video" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-muted/80">
                <TabsTrigger value="image-to-video">
                  <ImageIcon className="mr-2 h-4 w-4" /> Image to Video
                </TabsTrigger>
                <TabsTrigger value="text-to-video">
                  <TextIcon className="mr-2 h-4 w-4" /> Text to Video
                </TabsTrigger>
              </TabsList>
              <TabsContent value="image-to-video" className="mt-6">
                <Form {...imageForm}>
                  <form onSubmit={imageForm.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={imageForm.control}
                      name="text"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold">Video Idea</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Film className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                              <Input
                                placeholder="e.g., A dog wearing sunglasses on a skateboard"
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
                      control={imageForm.control}
                      name="image"
                      render={() => (
                        <FormItem>
                          <FormLabel className="font-semibold">
                            Reference Image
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
                        "Generate with Image"
                      )}
                    </Button>
                  </form>
                </Form>
              </TabsContent>
              <TabsContent value="text-to-video" className="mt-6">
                <Form {...textForm}>
                  <form onSubmit={textForm.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={textForm.control}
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
                        "Generate with Text"
                      )}
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>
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
          <Card className="mt-8 shadow-2xl border-border bg-card">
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
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
