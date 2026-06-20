import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from '@tanstack/react-router';
import { AppLogo } from '@/components/brand/app-logo';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { login as loginRequest } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { getPostLoginRoute } from '@/lib/auth/permissions';
import { useAuthStore } from '@/stores/auth.store';

const adminLoginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErrorMessage(null);

    try {
      const response = await loginRequest(values);
      login(response.accessToken, response.user);
      await navigate({ to: getPostLoginRoute(response.user) });
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
        return;
      }

      setErrorMessage('Unable to sign in. Please try again.');
    }
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-100 p-6">
      <Card className="w-full max-w-md border-0 shadow-xl">
        <CardHeader className="space-y-3 text-center">
          <AppLogo showLink={false} size="sm" className="mx-auto" />
          <CardTitle className="text-2xl">Admin Login</CardTitle>
          <CardDescription>
            Username and password access for administrators.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                autoComplete="username"
                placeholder="superAdmin"
                {...register('username')}
              />
              {errors.username ? (
                <p className="text-destructive text-sm">{errors.username.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register('password')}
              />
              {errors.password ? (
                <p className="text-destructive text-sm">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            {errorMessage ? (
              <p className="alert-error-sm">
                {errorMessage}
              </p>
            ) : null}

            <Button
              className="w-full bg-primary hover:bg-primary/90"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>

            <p className="text-center text-sm text-neutral-500">
              <Link to="/login" className="text-primary hover:underline">
                Back to OTP login
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
