import { useMemo, useState } from 'react';
import { RotateCcw, Search as SearchIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/label';
import { Avatar } from '@/components/ui/avatar';
import { RoleTag } from '@/components/ui/role-tag';
import { resetDatabase, updateUserRole } from '@/data/fakeDb';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dataChanged, selectAllUsers } from '@/store/orgSlice';
import { Role, Technology } from '@/types';

const ASSIGNABLE_ROLES = [Role.DL, Role.LSE, Role.TL, Role.PO, Role.ENGINEER];

export function ManageUsersPanel() {
  const dispatch = useAppDispatch();
  const allUsers = useAppSelector(selectAllUsers);
  const [query, setQuery] = useState('');

  const users = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const pool = allUsers.filter((u) => u.role !== Role.ADMIN);

    if (!needle) return pool.slice(0, 50);

    return pool
      .filter(
        (user) =>
          user.name.toLowerCase().includes(needle) ||
          user.email.toLowerCase().includes(needle) ||
          user.staffId?.toLowerCase().includes(needle),
      )
      .slice(0, 50);
  }, [allUsers, query]);

  const changeRole = (userId: string, role: Role) => {
    // No technology passed: an existing engineer keeps their stack.
    updateUserRole(userId, role);
    dispatch(dataChanged());
  };

  const changeTechnology = (userId: string, technology: Technology) => {
    updateUserRole(userId, Role.ENGINEER, technology);
    dispatch(dataChanged());
  };

  const reset = () => {
    resetDatabase();
    dispatch(dataChanged());
  };

  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Manage users</CardTitle>
            <CardDescription>Change a role, or move an engineer to another technology.</CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            Reset data
          </Button>
        </div>

        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email or staff ID…"
            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </CardHeader>

      <CardContent className="max-h-[36rem] space-y-2 overflow-y-auto scrollbar-thin">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex flex-col gap-3 rounded-md border border-border p-3 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={user.name} src={user.avatar} size="sm" />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <RoleTag role={user.role} short />

              <Select
                value={user.role}
                onChange={(e) => changeRole(user.id, e.target.value as Role)}
                className="h-9 w-36"
              >
                {ASSIGNABLE_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </Select>

              {user.role === Role.ENGINEER && (
                <Select
                  value={user.technology ?? Technology.BE}
                  onChange={(e) => changeTechnology(user.id, e.target.value as Technology)}
                  className="h-9 w-36"
                >
                  {Object.values(Technology).map((tech) => (
                    <option key={tech} value={tech}>
                      {tech}
                    </option>
                  ))}
                </Select>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
