import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label, Select } from '@/components/ui/label';
import { addSquad, addUser } from '@/data/fakeDb';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dataChanged, selectAllUsers } from '@/store/orgSlice';
import { Chapter, LocationType, ResourceType, Role, Technology } from '@/types';
import { cn } from '@/lib/utils';

const CHAPTERS: Chapter[] = ['Core & Tech', 'International', 'Products & Services', 'Payments & Regulatory'];
const RESOURCES: ResourceType[] = ['FTE', 'FTC', 'Vendor'];
const LOCATIONS: LocationType[] = ['Onsite', 'Offshore'];
const PERSON_ROLES = [Role.DL, Role.LSE, Role.TL, Role.PO, Role.ENGINEER];

const personSchema = z.object({
  name: z.string().min(3, 'Full name is required'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  role: z.nativeEnum(Role),
  technology: z.string().optional(),
  resource: z.string().optional(),
  location: z.string().optional(),
  staffId: z.string().optional(),
});

const squadSchema = z.object({
  name: z.string().min(3, 'Squad name is required'),
  description: z.string().min(10, 'Give the squad a one-line purpose'),
  chapter: z.string().min(1),
  location: z.string().min(1),
  dlId: z.string().min(1, 'Pick a delivery lead'),
  lseId: z.string().min(1, 'Pick an LSE'),
  tlId: z.string().min(1, 'Pick a tech lead'),
  poId: z.string().min(1, 'Pick a product owner'),
  jiraLink: z.string().optional(),
});

type PersonForm = z.infer<typeof personSchema>;
type SquadForm = z.infer<typeof squadSchema>;

function PersonPanel() {
  const dispatch = useAppDispatch();
  const [created, setCreated] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<PersonForm>({ defaultValues: { role: Role.ENGINEER } });

  const role = watch('role');

  const onSubmit = (values: PersonForm) => {
    const parsed = personSchema.safeParse(values);
    if (!parsed.success) return;

    const user = addUser({
      name: values.name,
      email: values.email || undefined,
      role: values.role,
      technology: values.role === Role.ENGINEER ? (values.technology as Technology) : undefined,
      resource: values.role === Role.ENGINEER ? (values.resource as ResourceType) : undefined,
      location: values.role === Role.ENGINEER ? (values.location as LocationType) : undefined,
      staffId: values.staffId || undefined,
    });

    dispatch(dataChanged());
    setCreated(`${user.name} added as ${user.role} — ${user.email}`);
    reset({ role: values.role, name: '', email: '', staffId: '' });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" placeholder="Layla Haddad" {...register('name')} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Select id="role" {...register('role')}>
            {PERSON_ROLES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" placeholder="Generated from the name if left blank" {...register('email')} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="staffId">Staff ID</Label>
          <Input id="staffId" placeholder="ENBD-10234" {...register('staffId')} />
        </div>

        {role === Role.ENGINEER && (
          <>
            <div className="space-y-2">
              <Label htmlFor="technology">Technology</Label>
              <Select id="technology" {...register('technology')}>
                {Object.values(Technology).map((tech) => (
                  <option key={tech} value={tech}>
                    {tech}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="resource">Resource</Label>
                <Select id="resource" {...register('resource')}>
                  {RESOURCES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Select id="location" {...register('location')}>
                  {LOCATIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </>
        )}
      </div>

      {created && (
        <p className="flex items-center gap-2 rounded-md bg-brand-green/10 px-3 py-2 text-sm text-brand-green">
          <Check className="h-4 w-4" />
          {created}
        </p>
      )}

      <Button type="submit">Create person</Button>
    </form>
  );
}

function SquadPanel() {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectAllUsers);
  const [created, setCreated] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SquadForm>({
    defaultValues: { chapter: CHAPTERS[0], location: 'Onsite' },
  });

  const byRole = (role: Role) => users.filter((u) => u.role === role);

  const onSubmit = (values: SquadForm) => {
    const parsed = squadSchema.safeParse(values);
    if (!parsed.success) return;

    const squad = addSquad({
      name: values.name,
      description: values.description,
      chapter: values.chapter as Chapter,
      location: values.location,
      dlId: values.dlId,
      lseId: values.lseId,
      tlId: values.tlId,
      poId: values.poId,
      jiraLink: values.jiraLink || undefined,
    });

    dispatch(dataChanged());
    setCreated(`${squad.name} created`);
    reset({ chapter: CHAPTERS[0], location: 'Onsite' });
  };

  const leaderSelect = (
    field: keyof Pick<SquadForm, 'dlId' | 'lseId' | 'tlId' | 'poId'>,
    label: string,
    role: Role,
  ) => (
    <div className="space-y-2">
      <Label htmlFor={field}>{label}</Label>
      <Select id={field} defaultValue="" {...register(field)}>
        <option value="" disabled>
          Select {label.toLowerCase()}
        </option>
        {byRole(role).map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </Select>
      {errors[field] && <p className="text-xs text-destructive">{errors[field]?.message}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="squad-name">Squad name</Label>
          <Input id="squad-name" placeholder="Instant Transfers" {...register('name')} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="chapter">Chapter</Label>
          <Select id="chapter" {...register('chapter')}>
            {CHAPTERS.map((chapter) => (
              <option key={chapter} value={chapter}>
                {chapter}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Input id="description" placeholder="What does this squad own?" {...register('description')} />
          {errors.description && (
            <p className="text-xs text-destructive">{errors.description.message}</p>
          )}
        </div>

        {leaderSelect('dlId', 'Delivery Lead', Role.DL)}
        {leaderSelect('lseId', 'Lead Software Engineer', Role.LSE)}
        {leaderSelect('tlId', 'Tech Lead', Role.TL)}
        {leaderSelect('poId', 'Product Owner', Role.PO)}

        <div className="space-y-2">
          <Label htmlFor="squad-location">Location</Label>
          <Select id="squad-location" {...register('location')}>
            {LOCATIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="jiraLink">Jira project</Label>
          <Input
            id="jiraLink"
            placeholder="https://jira.enbd.com/projects/IPT"
            {...register('jiraLink')}
          />
        </div>
      </div>

      {created && (
        <p className="flex items-center gap-2 rounded-md bg-brand-green/10 px-3 py-2 text-sm text-brand-green">
          <Check className="h-4 w-4" />
          {created}
        </p>
      )}

      <Button type="submit">Create squad</Button>
    </form>
  );
}

export function CreatePanel() {
  const [target, setTarget] = useState<'person' | 'squad'>('person');

  return (
    <Card>
      <CardHeader className="gap-4">
        <CardTitle>Create</CardTitle>
        <div className="flex w-fit gap-1 rounded-md bg-muted p-1">
          {(['person', 'squad'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setTarget(option)}
              className={cn(
                'rounded-sm px-4 py-1.5 text-sm font-medium capitalize transition-colors',
                target === option
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>{target === 'person' ? <PersonPanel /> : <SquadPanel />}</CardContent>
    </Card>
  );
}
