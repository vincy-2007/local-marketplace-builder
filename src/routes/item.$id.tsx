import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Heart, MapPin, Phone } from "lucide-react";

import { PhotoGallery } from "@/components/photo-gallery";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/use-favorites";
import { categoryLabel, conditionLabel, formatPosted, formatPrice } from "@/lib/categories";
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
  const photos = listing.image_urls.length > 0 ? listing.image_urls : listing.image_url ? [listing.image_url] : [];
  const condition = conditionLabel(listing.condition);
  const details = [
    { label: "Brand", value: listing.brand },
    { label: "Model", value: listing.model },
    { label: "Year", value: listing.year ? String(listing.year) : null },
    { label: "Condition", value: condition },
    { label: "Category", value: categoryLabel(listing.category) },
    { label: "Location", value: listing.city },
  ].flatMap((d) => (d.value ? [{ label: d.label, value: d.value }] : []));

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 pb-28 pt-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:pb-10">
      <div className="min-w-0 space-y-6">
        <PhotoGallery photos={photos} title={listing.title} />

        <section aria-labelledby="overview-heading" className="rounded-2xl border bg-card p-6">
          <h2 id="overview-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Overview
          </h2>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{listing.title}</h1>
              <p className="mt-2 text-3xl font-extrabold text-primary">{formatPrice(listing.price_inr)}</p>
            </div>
            <button
              type="button"
              onClick={() => favorites.toggle(listing.id)}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={saved}
              className="flex size-11 shrink-0 items-center justify-center rounded-full border hover:bg-accent"
            >
              <Heart className={cn("size-5", saved ? "fill-primary text-primary" : "text-foreground")} />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="size-4" />
              {listing.city}
            </span>
            <span>Posted {formatPosted(listing.created_at)}</span>
            <Link
              to="/search"
              search={{ category: listing.category }}
              className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground"
            >
              {categoryLabel(listing.category)}
            </Link>
            {condition && (
              <span className="rounded-full border px-3 py-1 text-xs font-semibold text-foreground">{condition}</span>
            )}
          </div>
          <h3 className="mt-6 text-lg font-bold">Description</h3>
          <p className="mt-2 whitespace-pre-line text-foreground/80">
            {listing.description || "The seller did not add a description."}
          </p>
        </section>

        <section aria-labelledby="details-heading" className="rounded-2xl border bg-card p-6">
          <h2 id="details-heading" className="text-lg font-bold">
            Key details
          </h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {details.map((detail) => (
              <div key={detail.label} className="min-w-0 rounded-xl bg-muted p-3">
                <dt className="text-xs text-muted-foreground">{detail.label}</dt>
                <dd className="mt-0.5 font-semibold wrap-break-word">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <aside className="lg:sticky lg:top-36 lg:self-start">
        <section className="rounded-2xl border bg-card p-6">
          <h2 className="text-sm font-semibold text-muted-foreground">Seller</h2>
          <p className="mt-1 text-lg font-bold">{listing.seller_name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{listing.city}</p>
          {listing.phone ? (
            <Button asChild className="mt-4 hidden w-full lg:inline-flex" size="lg">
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

      {listing.phone && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-card p-3 shadow-lg lg:hidden">
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <p className="truncate text-lg font-extrabold">{formatPrice(listing.price_inr)}</p>
              <p className="truncate text-xs text-muted-foreground">{listing.seller_name}</p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <a href={`tel:${listing.phone}`}>
                <Phone className="size-4" />
                Call seller
              </a>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
