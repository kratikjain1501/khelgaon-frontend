import { Link } from '@tanstack/react-router';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { canAccessMemberPortal } from '@/lib/auth/permissions';
import { useAuthStore } from '@/stores/auth.store';

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const showMemberActions = canAccessMemberPortal(user);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-page-title">Profile</h1>
        <p className="text-muted-foreground text-sm">
          Your account details for this session.
        </p>
      </div>

      {showMemberActions ? (
        <Card>
          <CardHeader>
            <CardTitle>Enrollments</CardTitle>
            <CardDescription>
              View existing enrollments or register yourself or a family member
              for a sport.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/my-enrollments">My Enrollments</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/enroll" search={{ sportId: undefined }}>
                New Enrollment
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/my-id-cards">My ID Cards</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Current session information</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm">
          <p>
            <span className="text-muted-foreground">Name:</span>{' '}
            <span className="font-medium">{user?.name ?? '—'}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Username:</span>{' '}
            <span className="font-medium">{user?.username ?? '—'}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Mobile:</span>{' '}
            <span className="font-medium">{user?.mobileNo ?? '—'}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Roles:</span>{' '}
            <span className="font-medium">
              {user?.roles?.length
                ? user.roles.map((role) => role.roleName).join(', ')
                : '—'}
            </span>
          </p>
          <p>
            <span className="text-muted-foreground">Login type:</span>{' '}
            <span className="font-medium">{user?.authType ?? '—'}</span>
          </p>
          <p>
            <span className="text-muted-foreground">User ID:</span>{' '}
            <span className="font-medium">{user?.id ?? '—'}</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
