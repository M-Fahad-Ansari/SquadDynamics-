import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { globalSearch } from '@/lib/globalSearch';
import { greeting } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';
import { selectAuthUser } from '@/store/authSlice';
import { SearchResult, Squad, User } from '@/types';

const SUGGESTION_LIMIT = 5;
const DEBOUNCE_MS = 150;

function suggestionLabel(result: SearchResult) {
  if (result.type === 'squad') {
    const squad = result.item as Squad;
    return { title: squad.name, subtitle: squad.chapter };
  }

  const user = result.item as User;
  return { title: user.name, subtitle: user.technology ?? user.role };
}

export function Header() {
  const navigate = useNavigate();
  const user = useAppSelector(selectAuthUser);

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = window.setTimeout(() => {
      setSuggestions(globalSearch(query).slice(0, SUGGESTION_LIMIT));
      setOpen(true);
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const today = useMemo(
    () =>
      new Date().toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    [],
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;

    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const goToSuggestion = (result: SearchResult) => {
    setOpen(false);
    setQuery('');

    if (result.type === 'squad') {
      navigate(`/squads/${(result.item as Squad).id}`);
      return;
    }

    navigate(`/search?q=${encodeURIComponent((result.item as User).name)}`);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-20 flex h-16 items-center gap-4 border-b border-border bg-card/80 px-4 backdrop-blur md:left-64 md:px-6">
      <div className="hidden lg:block">
        <p className="text-sm font-semibold">
          {greeting()}, {user?.name.split(' ')[0]}
        </p>
        <p className="text-xs text-muted-foreground">{today}</p>
      </div>

      <div ref={containerRef} className="relative mx-auto w-full max-w-md">
        <form onSubmit={submit}>
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => suggestions.length > 0 && setOpen(true)}
            placeholder="Search people, squads, technologies…"
            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>

        {open && suggestions.length > 0 && (
          <div className="absolute inset-x-0 top-12 animate-slide-down overflow-hidden rounded-md border border-border bg-card shadow-lg">
            {suggestions.map((result, i) => {
              const { title, subtitle } = suggestionLabel(result);

              return (
                <button
                  key={`${result.type}-${result.item.id}-${i}`}
                  type="button"
                  onClick={() => goToSuggestion(result)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-secondary"
                >
                  <Avatar name={title} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <ThemeSwitcher variant="minimal" />
        {user && <Avatar name={user.name} src={user.avatar} size="sm" />}
      </div>
    </header>
  );
}
