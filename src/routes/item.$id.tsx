import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Heart, ImageOff, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/use-favorites";
import { categoryLabel, formatPosted, formatPrice } from "@/lib/categories";
import { listingQuery } from "@/lib/listings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/item/$id")({
  loader: async ({ context, params }) => {
    const listing = await context.queryClient.ensureQueryData(listingQuery(params.id));
    if (!listing) throw notFound();
    return { title: listing.title, description: listing.description };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — Vexora` },
          { name: "description", content: loaderData.description.slice(0, 150) || loaderData.title },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.description.slice(0, 150) || loaderData.title },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary" },
        ]
      : [{ title: "Ad — Vexora" }, { name: "robots", content: "noindex" }],
  }),
  errorComponent: () => (
    <p className="mx-auto max-w-7xl px-4 py-16 text-center text-muted-foreground">
      This ad could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-7xl px-4 py-16 text-center">
      <h1 className="text-2xl font-extrabold">This ad is no longer available</h1>
      <Link to="/search" className="mt-4 inline-block font-semibold text-primary hover:underline">
        Browse other ads
      </Link>
    </div>
  ),
  component: ItemPage,
});

function ItemPage() {
  const { id } = Route.useParams();
  const { data: listing } = useSuspenseQuery(listingQuery(id));
  const favorites = useFavorites();
  if (!listing) return null;
  const saved = favorites.isSaved(listing.id);

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <div className="flex aspect-4/3 items-center justify-center overflow-hidden rounded-2xl bg-muted">
          {listing.image_url ? (
            <img src={listing.image_url} alt={listing.title} fetchPriority="high" className="size-full object-contain" />
          ) : (
            <ImageOff className="size-12 text-muted-foreground" />
          )}
        </div>
        <section className="rounded-2xl border bg-card p-6">
          <h2 className="text-lg font-bold">Description</h2>
          <p className="mt-2 whitespace-pre-line text-foreground/80">
            {listing.description || "The seller did not add a description."}
          </p>
        </section>
      </div>

      <aside className="space-y-4">
        <section className="rounded-2xl border bg-card p-6">
          <div className="flex items-start justify-between gap-3">
            <p className="text-3xl font-extrabold">{formatPrice(listing.price_inr)}</p>
            <button
              type="button"
              onClick={() => favorites.toggle(listing.id)}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={saved}
              className="flex size-10 shrink-0 items-center justify-center rounded-full border hover:bg-accent"
            >
              <Heart className={cn("size-5", saved ? "fill-primary text-primary" : "text-foreground")} />
            </button>
          </div>
          <h1 className="mt-2 text-lg font-semibold">{listing.title}</h1>
          <p className="mt-4 flex items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="size-4" />
              {listing.city}
            </span>
            <span>{formatPosted(listing.created_at)}</span>
          </p>
          <Link
            to="/search"
            search={{ category: listing.category }}
            className="mt-3 inline-block rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground"
          >
            {categoryLabel(listing.category)}
          </Link>
        </section>

        <section className="rounded-2xl border bg-card p-6">
          <h2 className="text-sm font-semibold text-muted-foreground">Seller</h2>
          <p className="mt-1 text-lg font-bold">{listing.seller_name}</p>
          {listing.phone ? (
            <Button asChild className="mt-4 w-full" size="lg">
              <a href={`tel:${listing.phone}`}>
                <Phone className="size-4" />
                Call {listing.phone}
              </a>
            </Button>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">This seller did not share a phone number.</p>
          )}
        </section>
      </aside>
    </div>
  );
}
