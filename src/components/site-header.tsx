import { ManageAccountButton, SignOutButton } from "@lovable.dev/lovable-auth-js";
import { Link, useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { Heart, LayoutGrid, MapPin, Plus, Search, User } from "lucide-react";
import type { FormEvent } from "react";

import { AuthButtons } from "@/components/auth-buttons";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { lovable } from "@/integrations/lovable-client";
import { CATEGORIES, CITIES } from "@/lib/categories";

const ALL = "all";

export function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Vexora home">
      <img src="/favicon.svg" alt="" width={36} height={36} className="size-9" />
      <span className="hidden text-xl font-extrabold tracking-tight text-primary sm:inline">
        vexora
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const navigate = useNavigate();
  const router = useRouter();
  const search = useSearch({ strict: false });
  const { data: session } = lovable.auth.useSession();
  const user = session?.user;

  const onSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    void navigate({
      to: "/search",
      search: { ...(q ? { q } : {}), ...(search.city ? { city: search.city } : {}) },
    });
  };

  const onCity = (value: string) => {
    void navigate({
      to: "/search",
      search: {
        ...(search.q ? { q: search.q } : {}),
        ...(search.category ? { category: search.category } : {}),
        ...(value === ALL ? {} : { city: value }),
      },
    });
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-card shadow-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <Logo />

        <div className="ml-auto sm:hidden">
          <ThemeToggle />
        </div>

        <div className="order-3 w-full sm:order-none sm:w-52">
          <Select value={search.city ?? ALL} onValueChange={onCity}>
            <SelectTrigger className="h-11 w-full rounded-full" aria-label="Location">
              <span className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All India</SelectItem>
              {CITIES.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <form
          onSubmit={onSearch}
          role="search"
          className="order-4 flex h-11 w-full min-w-0 flex-1 items-center rounded-full border bg-background pl-5 pr-1 focus-within:ring-2 focus-within:ring-ring sm:order-none sm:w-auto"
        >
          <input
            key={search.q ?? ""}
            name="q"
            defaultValue={search.q ?? ""}
            placeholder='Search "Cars"'
            aria-label="Search ads"
            className="min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            aria-label="Search"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Search className="size-4" />
          </button>
        </form>

        <div className="flex w-full items-center justify-end gap-1 sm:w-auto sm:gap-2">
          <Link
            to="/wishlist"
            className="flex flex-col items-center rounded-md px-2 py-1 text-xs font-medium hover:bg-accent"
          >
            <Heart className="size-5 text-primary" />
            Wishlist
          </Link>

          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          {user ? (
            <Popover>
              <PopoverTrigger asChild>
                <button className="flex flex-col items-center rounded-md px-2 py-1 text-xs font-medium hover:bg-accent">
                  {user.image ? (
                    <img src={user.image} alt="" className="size-5 rounded-full object-cover" />
                  ) : (
                    <User className="size-5 text-primary" />
                  )}
                  Account
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-60 space-y-1 p-2">
                <p className="truncate px-2 py-1 text-sm font-semibold">
                  {user.name ?? user.email ?? "Your account"}
                </p>
                <Button asChild variant="ghost" className="w-full justify-start">
                  <Link to="/my-ads">My ads</Link>
                </Button>
                <ManageAccountButton client={lovable.auth} locale="en">
                  <Button variant="ghost" className="w-full justify-start">
                    Manage account
                  </Button>
                </ManageAccountButton>
                <SignOutButton
                  client={lovable.auth}
                  callbackURL="/"
                  onSignedOut={() => {
                    void router.invalidate();
                  }}
                >
                  <Button variant="ghost" className="w-full justify-start">
                    Sign out
                  </Button>
                </SignOutButton>
              </PopoverContent>
            </Popover>
          ) : (
            <AuthButtons compact />
          )}

          <Link
            to="/post"
            className="flex h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-4 border-highlight bg-card px-4 text-sm font-bold text-primary shadow-sm transition-transform hover:-translate-y-0.5"
          >
            <Plus className="size-4" strokeWidth={3} />
            Post Ad
          </Link>
        </div>
      </div>

      <nav
        aria-label="Categories"
        className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 pb-3"
      >
        <Link
          to="/search"
          className="flex shrink-0 items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
        >
          <LayoutGrid className="size-4" />
          ALL CATEGORIES
        </Link>
        {CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            to="/search"
            search={{ category: category.slug }}
            className="shrink-0 rounded-full border px-3 py-1.5 text-sm hover:border-primary hover:text-primary"
          >
            {category.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
