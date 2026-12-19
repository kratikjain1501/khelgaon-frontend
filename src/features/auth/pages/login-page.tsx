import { OtpLoginForm } from '@/features/auth/components/otp-login-form';

export function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-100 p-4 sm:p-6">
      <OtpLoginForm />
    </div>
  );
}
