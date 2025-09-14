"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { KeyRound, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PasswordProtectionProps {
  onSuccess: () => void;
}

export function PasswordProtection({ onSuccess }: PasswordProtectionProps) {
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const correctPassword = "2684";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate a network request
    setTimeout(() => {
      if (password === correctPassword) {
        onSuccess();
      } else {
        toast({
          title: "Incorrect Password",
          description: "Please try again.",
          variant: "destructive",
        });
        setPassword("");
      }
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="bg-gradient-to-br from-black via-blue-950 to-purple-950 text-foreground min-h-screen flex items-center justify-center">
      <main className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center">
          <div className="w-full max-w-md">
            <header className="text-center mb-8">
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
                  <KeyRound className="h-6 w-6 text-primary" />
                  Enter Access Code
                </CardTitle>
                <CardDescription>
                  This application is password protected.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="text-lg text-center h-12"
                      disabled={isLoading}
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full font-bold text-lg py-6 bg-primary hover:bg-primary/90 text-primary-foreground"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Unlock"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
