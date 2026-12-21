import { Link, useNavigate } from '@tanstack/react-router';
import { AppLogo } from '@/components/brand/app-logo';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { OtpVerification } from '@/features/auth/components/otp-verification';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginWithOtp } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { getPostLoginRoute } from '@/lib/auth/permissions';
import {
  digitsOnlyField,
  MOBILE_NO_LENGTH,
  mobileNoField,
} from '@/lib/validation/identity';
import { useAuthStore } from '@/stores/auth.store';

const otpLoginSchema = z.object({
  mobileNo: mobileNoField,
});

type OtpLoginFormValues = z.infer<typeof otpLoginSchema>;

interface OtpLoginFormProps {
  title?: string;
  description?: string;
  showAdminLink?: boolean;
}

export function OtpLoginForm({
  title = 'Login',
  description = 'Enter your registered mobile number and OTP to view your enrollments.',
  showAdminLink = true,
}: OtpLoginFormProps) {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const loginForTokenRef = useRef<string | null>(null);

  const {
    register,
    watch,
    formState: { errors },
  } = useForm<OtpLoginFormValues>({
    resolver: zodResolver(otpLoginSchema),
    defaultValues: {
      mobileNo: '',
    },
  });

  const mobileNo = watch('mobileNo');

  useEffect(() => {
    setVerificationToken(null);
    loginForTokenRef.current = null;
  }, [mobileNo]);

  useEffect(() => {
    if (!verificationToken) {
      return;
    }

    if (loginForTokenRef.current === verificationToken) {
      return;
    }

    loginForTokenRef.current = verificationToken;

    void (async () => {
      setIsSubmitting(true);
      setErrorMessage(null);

      try {
        const response = await loginWithOtp({ verificationToken });
        login(response.user);
        await navigate({ to: getPostLoginRoute(response.user) });
      } catch (error) {
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : 'Unable to sign in. Please verify OTP again.',
        );
        setVerificationToken(null);
        loginForTokenRef.current = null;
      } finally {
        setIsSubmitting(false);
      }
    })();
  }, [verificationToken, login, navigate]);

  return (
    <Card className="w-full max-w-lg border-0 shadow-xl">
      <CardHeader className="space-y-3 text-center">
        <AppLogo showLink={false} size="sm" className="mx-auto" />
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="mobileNo">Mobile Number</Label>
          <Input
            id="mobileNo"
            placeholder="10-digit mobile number"
            autoComplete="tel-national"
            {...digitsOnlyField(register('mobileNo'), MOBILE_NO_LENGTH)}
          />
          {errors.mobileNo ? (
            <p className="text-destructive text-sm">{errors.mobileNo.message}</p>
          ) : null}
        </div>

        <OtpVerification
          mobileNo={mobileNo}
          purpose="login"
          onVerified={setVerificationToken}
        />

        {errorMessage ? (
          <p className="alert-error-sm">
            {errorMessage}
          </p>
        ) : null}

        {isSubmitting ? (
          <p className="text-center text-sm text-neutral-600">Signing in…</p>
        ) : null}

        <div className="space-y-2 text-center text-sm text-neutral-500">
          {showAdminLink ? (
            <p>
              <Link to="/admin/login" className="text-primary hover:underline">
                Admin login
              </Link>
            </p>
          ) : null}
          <p>
            <Link to="/" className="text-primary hover:underline">
              Back to website
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
