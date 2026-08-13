"use client";

import * as React from "react";
import { Loader2, Sparkles, TrendingUp } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { devSignInAction } from "./actions";
import { GithubIcon, GoogleIcon } from "@/components/icons/SocialIcons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTextInputChange } from "@/hooks/useTextInputChange";
import { signIn, signUp } from "@/lib/auth-client";

interface SignInFormProps {
  googleSignInEnabled: boolean;
  githubSignInEnabled: boolean;
  isDev: boolean;
}

export function SignInForm({ googleSignInEnabled, githubSignInEnabled, isDev }: SignInFormProps) {
  const [mode, setMode] = React.useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isDevLoading, setIsDevLoading] = React.useState(false);

  const handleEmailChange = useTextInputChange(setEmail);
  const handlePasswordChange = useTextInputChange(setPassword);
  const handleNameChange = useTextInputChange(setName);

  const handleTabChange = React.useCallback((value: string) => {
    setMode(value as "sign-in" | "sign-up");
    setError(null);
  }, []);

  const handleSubmit = React.useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setError(null);
      setIsLoading(true);

      try {
        if (mode === "sign-in") {
          const res = await signIn.email({
            email,
            password,
            callbackURL: "/",
          });
          if (res?.error) {
            setError(res.error.message || "Failed to sign in. Please check your credentials.");
            setIsLoading(false);
          }
        } else {
          const res = await signUp.email({
            email,
            password,
            name: name || email.split("@")[0],
            callbackURL: "/",
          });
          if (res?.error) {
            setError(res.error.message || "Failed to create account. Please try again.");
            setIsLoading(false);
          }
        }
      } catch {
        setError("An unexpected error occurred. Please try again.");
        setIsLoading(false);
      }
    },
    [mode, email, password, name],
  );

  const handleGithubSignIn = React.useCallback(async () => {
    setError(null);
    setIsLoading(true);
    try {
      const res = await signIn.social({ provider: "github", callbackURL: "/" });
      if (res?.error) {
        setError(res.error.message || "Failed to sign in with GitHub.");
        setIsLoading(false);
      }
    } catch {
      setError("Failed to sign in with GitHub.");
      setIsLoading(false);
    }
  }, []);

  const handleGoogleSignIn = React.useCallback(async () => {
    setError(null);
    setIsLoading(true);
    try {
      const res = await signIn.social({ provider: "google", callbackURL: "/" });
      if (res?.error) {
        setError(res.error.message || "Failed to sign in with Google.");
        setIsLoading(false);
      }
    } catch {
      setError("Failed to sign in with Google.");
      setIsLoading(false);
    }
  }, []);

  const handleDevSignIn = React.useCallback(async () => {
    setError(null);
    setIsDevLoading(true);
    try {
      await devSignInAction();
    } catch (err) {
      unstable_rethrow(err);
      setError(err instanceof Error ? err.message : "Dev sign-in failed.");
      setIsDevLoading(false);
    }
  }, []);

  const showSocialProviders = googleSignInEnabled || githubSignInEnabled;

  return (
    <Card className="w-full max-w-md shadow-lg border-border/60">
      <CardHeader className="space-y-2 text-center pb-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-1">
          <TrendingUp className="size-6" />
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">Investment Planner</CardTitle>
        <CardDescription>
          {mode === "sign-in" ? "Sign in to access your financial projections" : "Create an account to start planning your investments"}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <Tabs value={mode} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="sign-in">Sign In</TabsTrigger>
            <TabsTrigger value="sign-up">Sign Up</TabsTrigger>
          </TabsList>

          {error && (
            <div className="rounded-lg bg-destructive/15 p-3 text-sm text-destructive font-medium mb-4">
              {error}
            </div>
          )}

          <TabsContent value="sign-in" className="mt-0">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signin-email">Email</Label>
                <Input
                  id="signin-email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={handleEmailChange}
                  disabled={isLoading || isDevLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signin-password">Password</Label>
                <Input
                  id="signin-password"
                  type="password"
                  required
                  value={password}
                  onChange={handlePasswordChange}
                  disabled={isLoading || isDevLoading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading || isDevLoading}>
                {isLoading ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                Sign In
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="sign-up" className="mt-0">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signup-name">Full Name</Label>
                <Input
                  id="signup-name"
                  type="text"
                  placeholder="Jane Doe"
                  required
                  value={name}
                  onChange={handleNameChange}
                  disabled={isLoading || isDevLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={handleEmailChange}
                  disabled={isLoading || isDevLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  type="password"
                  required
                  value={password}
                  onChange={handlePasswordChange}
                  disabled={isLoading || isDevLoading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading || isDevLoading}>
                {isLoading ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
                Create Account
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        {showSocialProviders && (
          <div className="space-y-4 pt-2">
            <div className="relative flex items-center justify-center">
              <Separator className="w-full" />
              <span className="absolute bg-card px-2 text-xs text-muted-foreground uppercase tracking-wider">
                Or continue with
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {githubSignInEnabled && (
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleGithubSignIn}
                  disabled={isLoading || isDevLoading}
                  className="w-full"
                >
                  <GithubIcon className="size-4 mr-2" />
                  GitHub
                </Button>
              )}
              {googleSignInEnabled && (
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading || isDevLoading}
                  className="w-full"
                >
                  <GoogleIcon className="size-4 mr-2" />
                  Google
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>

      {isDev && (
        <CardFooter className="flex flex-col pt-0">
          <Separator className="w-full mb-4" />
          <Button
            variant="secondary"
            type="button"
            onClick={handleDevSignIn}
            disabled={isLoading || isDevLoading}
            className="w-full bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 dark:text-amber-400"
          >
            {isDevLoading ? <Loader2 className="size-4 animate-spin mr-2" /> : <Sparkles className="size-4 mr-2" />}
            Sign in as Demo User (Dev Bypass)
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
