"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  // Check for NextAuth default errors in URL
  React.useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam === "CredentialsSignin") {
      setError("Invalid email or password. Please try again.");
    } else if (errorParam) {
      setError("An unexpected authentication error occurred.");
    }
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
        setIsLoading(false);
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError("Failed to connect to authentication server.");
      setIsLoading(false);
    }
  };

  return (
    <Card className="border border-slate-200 bg-white shadow-xl rounded-2xl">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-2xl font-bold tracking-tight text-slate-900 text-center">
          Welcome back
        </CardTitle>
        <CardDescription className="text-center text-slate-500">
          Enter your credentials to access your workspaces
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-600 border border-red-200">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Email Address
            </label>
            <Input
              type="email"
              placeholder="name@company.com"
              disabled={isLoading}
              className={errors.email ? "border-red-300 focus:border-red-400" : ""}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs font-medium text-red-500 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Password
              </label>
            </div>
            <Input
              type="password"
              placeholder="••••••••"
              disabled={isLoading}
              className={errors.password ? "border-red-300 focus:border-red-400" : ""}
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs font-medium text-red-500 mt-1">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" variant="accent" className="w-full font-semibold" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-semibold text-accent hover:underline">
            Sign up for free
          </Link>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
          <p className="font-medium">Demo logins:</p>
          <div className="mt-1 space-y-0.5">
            <p>Admin: <code className="bg-slate-50 px-1 rounded text-slate-600 font-mono">admin@brandflow.com</code> / <code className="bg-slate-50 px-1 rounded text-slate-600 font-mono">password123</code></p>
            <p>Member: <code className="bg-slate-50 px-1 rounded text-slate-600 font-mono">member@brandflow.com</code> / <code className="bg-slate-50 px-1 rounded text-slate-600 font-mono">password123</code></p>
            <p>Client: <code className="bg-slate-50 px-1 rounded text-slate-600 font-mono">client@brandflow.com</code> / <code className="bg-slate-50 px-1 rounded text-slate-600 font-mono">password123</code></p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={
      <div className="flex items-center justify-center p-12 text-center text-sm text-slate-500 bg-white border border-slate-200 shadow-xl rounded-2xl">
        <div className="animate-pulse">Loading login form...</div>
      </div>
    }>
      <LoginForm />
    </React.Suspense>
  );
}
