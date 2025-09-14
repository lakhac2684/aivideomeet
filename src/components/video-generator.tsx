'use client';

import {useState} from 'react';
import Link from 'next/link';
import {useForm} from 'react-hook-form';
import {z} from 'zod';
import {zodResolver} from '@hookform/resolvers/zod';
import {
  Film,
  Image as ImageIcon,
  Loader2,
  Wand2,
  TextIcon,
  Cpu,
  Clapperboard,
  Share2,
  Sparkles,
  History,
  Video,
} from 'lucide-react';

import {Button} from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {Input} from '@/components/ui/input';
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs';
import {generateVideoIdea} from '@/ai/flows/generate-video-idea';
import {useToast} from '@/hooks/use-toast';
import {ScrollArea} from './ui/scroll-area';

const imageToVideoSchema = z.object({
  text: z.string().min(1, {message: 'A video prompt is required.'}),
  image: z.any().refine(files => files?.length > 0, 'An image is required.'),
});

const textToVideoSchema = z.object({
  text: z.string().min(1, {message: 'A video prompt is required.'}),
});

const features = [
  {
    icon: Cpu,
    title: 'AI-Powered Generation',
    description:
      'Leverages state-of-the-art AI to transform your text and images into dynamic video content.',
  },
  {
    icon: Clapperboard,
    title: 'Multiple Generation Modes',
    description:
      'Choose between text-to-video and image-to-video to bring your creative concepts to life.',
  },
  {
    icon: Share2,
    title: 'Easy to Use & Share',
    description:
      'An intuitive interface makes video creation a breeze. Download and share your videos anywhere.',
  },
];

export function VideoGenerator() {
  const [isLoading, setIsLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const {toast} = useToast();

  const imageForm = useForm<z.infer<typeof imageToVideoSchema>>({
    resolver: zodResolver(imageToVideoSchema),
    defaultValues: {
      text: '',
      image: undefined,
    },
  });

  const textForm = useForm<z.infer<typeof textToVideoSchema>>({
    resolver: zodResolver(textToVideoSchema),
    defaultValues: {
      text: '',
    },
  });

  const imageRef = imageForm.register('image');

  async function onSubmit(values: {text: string; image?: FileList}) {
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
        reader.onerror = error => {
          toast({
            title: 'Error Reading File',
            description: 'There was a problem reading your image file.',
            variant: 'destructive',
          });
          setIsLoading(false);
          reject(error);
          return;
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
        setHistory(prevHistory => [result.videoUrl, ...prevHistory]);
      } else {
        throw new Error('The API did not return a valid video URL.');
      }
    } catch (error) {
      console.error('Video generation failed:', error);
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Failed to generate video. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="bg-gradient-to-br from-black via-blue-950 to-purple-950 text-foreground min-h-screen">
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col items-center justify-center">
          <div className="w-full max-w-2xl space-y-8">
            <header className="text-center">
              <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                VividVerse
              </h1>
              <p className="text-muted-foreground mt-2 text-lg">
                Create stunning AI videos from your imagination
              </p>
              <p className="text-muted-foreground mt-1 text-sm">
                Made by - @Meetsehgal
              </p>
            </header>

            <Card className="w-full shadow-2xl border-border bg-card/80 backdrop-blur-sm shadow-primary/20">
              <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-2">
                  <Wand2 className="h-6 w-6 text-primary" />
                  Create Your Video
                </CardTitle>
                <CardDescription>
                  Choose your generation method and bring your ideas to life.
                </CardDescription>
                <p className="text-xs text-muted-foreground pt-1">
                  Use a great prompt for a great result.
                </p>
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
                      <form
                        onSubmit={imageForm.handleSubmit(onSubmit)}
                        className="space-y-6"
                      >
                        <FormField
                          control={imageForm.control}
                          name="text"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel className="font-semibold">
                                Video prompt
                              </FormLabel>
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
                        <div className="space-y-4">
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
                              'Generate Video'
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full"
                            asChild
                          >
                            <Link
                              href="https://gemini.google.com/"
                              target="_blank"
                            >
                              <Sparkles className="mr-2 h-4 w-4" />
                              Write prompt with Gemini
                            </Link>
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </TabsContent>
                  <TabsContent value="text-to-video" className="mt-6">
                    <Form {...textForm}>
                      <form
                        onSubmit={textForm.handleSubmit(onSubmit)}
                        className="space-y-6"
                      >
                        <FormField
                          control={textForm.control}
                          name="text"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel className="font-semibold">
                                Video prompt
                              </FormLabel>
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
                        <div className="space-y-4">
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
                              'Generate with Text'
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full"
                            asChild
                          >
                            <Link
                              href="https://gemini.google.com/"
                              target="_blank"
                            >
                              <Sparkles className="mr-2 h-4 w-4" />
                              Write prompt with Gemini
                            </Link>
                          </Button>
                        </div>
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

            {(videoUrl || history.length > 0) && !isLoading && (
              <Card className="mt-8 shadow-2xl border-border bg-card/80 backdrop-blur-sm">
                <Tabs defaultValue="video" className="w-full">
                  <CardHeader>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="video">
                        <Video className="mr-2 h-4 w-4" />
                        Latest Video
                      </TabsTrigger>
                      <TabsTrigger value="history">
                        <History className="mr-2 h-4 w-4" />
                        History
                      </TabsTrigger>
                    </TabsList>
                  </CardHeader>
                  <TabsContent value="video">
                    {videoUrl && (
                      <CardContent>
                        <div className="aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                          <video
                            key={videoUrl}
                            controls
                            playsInline
                            autoPlay
                            loop
                            muted
                            className="w-full h-full object-contain"
                            src={videoUrl}
                          >
                            Your browser does not support the video tag.
                          </video>
                        </div>
                      </CardContent>
                    )}
                  </TabsContent>
                  <TabsContent value="history">
                    <CardContent>
                      {history.length > 0 ? (
                        <ScrollArea className="h-72 w-full rounded-md border p-4">
                          <div className="space-y-4">
                            {history.map((histVideoUrl, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-4"
                              >
                                <div className="w-1/3 aspect-video rounded-md bg-muted overflow-hidden">
                                  <video
                                    src={histVideoUrl}
                                    className="w-full h-full object-cover"
                                    preload="metadata"
                                  ></video>
                                </div>
                                <div className="flex-1">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setVideoUrl(histVideoUrl)}
                                  >
                                    View
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      ) : (
                        <div className="text-center py-10">
                          <p className="text-muted-foreground">
                            No videos generated in this session yet.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </TabsContent>
                </Tabs>
              </Card>
            )}
          </div>
        </div>
      </main>
      <footer className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-headline text-3xl md:text-4xl font-bold">
              How It Works
            </h2>
            <p className="text-muted-foreground mt-2 text-lg">
              Simple, Powerful, and Fast.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-lg bg-card/80 backdrop-blur-sm border border-border transition-transform transform hover:scale-105 hover:shadow-primary/20"
              >
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 mx-auto mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

    