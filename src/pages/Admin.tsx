import { useState } from 'react';
import { CreatePanel } from '@/components/admin/CreatePanel';
import { ImportPanel } from '@/components/admin/ImportPanel';
import { ManageUsersPanel } from '@/components/admin/ManageUsersPanel';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'create', label: 'Create' },
  { id: 'import', label: 'Bulk import' },
  { id: 'manage', label: 'Manage users' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function Admin() {
  const [tab, setTab] = useState<TabId>('create');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p className="text-sm text-muted-foreground">
          Add people and squads, import a spreadsheet, or fix someone's role.
        </p>
      </div>

      <div className="flex w-fit gap-1 rounded-md bg-muted p-1">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              'rounded-sm px-4 py-1.5 text-sm font-medium transition-colors',
              tab === id
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'create' && <CreatePanel />}
      {tab === 'import' && <ImportPanel />}
      {tab === 'manage' && <ManageUsersPanel />}
    </div>
  );
}
