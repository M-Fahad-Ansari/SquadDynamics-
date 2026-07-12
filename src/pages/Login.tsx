import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AtSign, Loader2, LockKeyhole, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { fakeDb } from '@/data/fakeDb';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { login, selectAuthError, selectIsAuthenticated } from '@/store/authSlice';
import { Role } from '@/types';
import { cn } from '@/lib/utils';

const schema = z.object({
  identifier: z.string().min(1, 'Enter your email or username'),
  password: z.string().min(1, 'Enter your password'),
});

type LoginForm = z.infer<typeof schema>;
type Mode = 'email' | 'username';

const DEMO_ROLES: Role[] = [Role.ADMIN, Role.DL, Role.LSE, Role.TL];

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const error = useAppSelector(selectAuthError);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const [mode, setMode] = useState<Mode>('email');
  const [pending, setPending] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoginForm>({ defaultValues: { identifier: '', password: '' } });

  const [identifier, password] = watch(['identifier', 'password']);
  const canSubmit = identifier.trim().length > 0 && password.length > 0;

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const onSubmit = (values: LoginForm) => {
    const parsed = schema.safeParse(values);
    if (!parsed.success) return;

    setPending(true);
    // A beat of latency so the button state is actually visible.
    window.setTimeout(() => {
      const ok = dispatch(login(values.identifier, values.password));
      setPending(false);
      if (ok) navigate('/dashboard');
    }, 350);
  };

  const quickLogin = (role: Role) => {
    const match = fakeDb.users.find((u) => u.role === role);
    if (!match) return;

    const identifier = mode === 'email' ? match.email : match.username;
    setValue('identifier', identifier);
    setValue('password', match.password);

    dispatch(login(identifier, match.password));
    navigate('/dashboard');
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-red/25 blur-3xl animate-blob" />
        <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-primary/20 blur-3xl animate-blob [animation-delay:3s]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-brand-green/20 blur-3xl animate-blob [animation-delay:6s]" />
      </div>

      <div className="relative w-full max-w-md animate-fade-in rounded-lg border border-border bg-card/90 p-8 shadow-xl backdrop-blur">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-red text-lg font-bold text-white">
            SD
          </div>
          <h1 className="text-2xl font-semibold">Squad Dynamics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Unlocking engineering potential with squad telemetry
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-1 rounded-md bg-muted p-1">
          {(['email', 'username'] as Mode[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              className={cn(
                'flex items-center justify-center gap-2 rounded-sm py-1.5 text-sm font-medium capitalize transition-colors',
                mode === option
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {option === 'email' ? <AtSign className="h-3.5 w-3.5" /> : <UserRound className="h-3.5 w-3.5" />}
              {option}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="identifier">{mode === 'email' ? 'Email address' : 'Username'}</Label>
            <Input
              id="identifier"
              autoComplete="username"
              placeholder={mode === 'email' ? 'you@enbd.com' : 'yourname'}
              {...register('identifier')}
            />
            {errors.identifier && (
              <p className="text-xs text-destructive">{errors.identifier.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="pl-9"
                {...register('password')}
              />
            </div>
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={!canSubmit || pending}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign in
          </Button>
        </form>

        <div className="mt-6 border-t border-border pt-4">
          <p className="mb-3 text-center text-xs text-muted-foreground">Sign in as a demo user</p>
          <div className="grid grid-cols-4 gap-2">
            {DEMO_ROLES.map((role) => (
              <Button key={role} type="button" variant="outline" size="sm" onClick={() => quickLogin(role)}>
                {role}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
