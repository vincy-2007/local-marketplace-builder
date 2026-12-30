import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { ListingGrid } from "@/components/listing-card";
import { categoryLabel } from "@/lib/categories";
import { listingsQuery } from "@/lib/listings";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  city: z.string().optional(),
});

export const Route = createFileRoute("/search")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ q: search.q, category: search.category, city: search.city }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(listingsQuery(deps)),
  head: () => ({
    meta: [
      { title: "Browse ads — Vexora" },
      { name: "description", content: "Search ads by keyword, category and city on Vexora." },
      { property: "og:title", content: "Browse ads — Vexora" },
      { property: "og:description", content: "Search ads by keyword, category and city on Vexora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: () => (
    <p className="mx-auto max-w-7xl px-4 py-16 text-center text-muted-foreground">
      The ads could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => (
    <p className="mx-auto max-w-7xl px-4 py-16 text-center text-muted-foreground">Page not found.</p>
  ),
  component: SearchPage,
});

function SearchPage() {
  const search = Route.useSearch();
  const { data: listings } = useSuspenseQuery(listingsQuery(search));

  const heading = search.category ? categoryLabel(search.category) : "All ads";
  const details = [search.q ? `matching "${search.q}"` : null, search.city ? `in ${search.city}` : "in India"]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-extrabold tracking-tight">{heading}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {listings.length} {listings.length === 1 ? "ad" : "ads"} {details}
      </p>

      <div className="mt-6">
        {listings.length > 0 ? (
          <ListingGrid listings={listings} priorityCount={4} />
        ) : (
          <div className="rounded-xl border border-dashed p-10 text-center">
            <p className="font-semibold">No ads found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try another search, or look at everything on Vexora.
            </p>
            <Link to="/search" className="mt-4 inline-block font-semibold text-primary hover:underline">
              See all ads
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
