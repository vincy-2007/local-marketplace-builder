import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { AuthButtons } from "@/components/auth-buttons";
import { ListingGrid } from "@/components/listing-card";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Your wishlist — Vexora" },
      { name: "description", content: "The ads you saved on Vexora." },
      { property: "og:title", content: "Your wishlist — Vexora" },
      { property: "og:description", content: "The ads you saved on Vexora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const { data: session } = lovable.auth.useSession();
  const userId = session?.user.id;

  const wishlist = useQuery({
    queryKey: ["wishlist", userId ?? ""],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select("created_at, listings(id,user_id,title,description,price_inr,category,city,image_url,created_at)")
        .order("created_at", { ascending: false });
      if (error) throw new Error("Could not load your wishlist");
      return data.flatMap((row) => (row.listings ? [row.listings] : []));
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-extrabold tracking-tight">Your wishlist</h1>
      <div className="mt-6">
        {!userId ? (
          <div className="rounded-xl border border-dashed p-10">
            <p className="mb-4 font-semibold">Log in to see the ads you saved.</p>
            <AuthButtons callbackURL="/wishlist" />
          </div>
        ) : wishlist.isError ? (
          <p role="alert" className="text-destructive">
            Your wishlist could not be loaded. Please refresh the page.
          </p>
        ) : wishlist.isPending ? (
          <p className="text-muted-foreground">Loading your wishlist…</p>
        ) : wishlist.data.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center">
            <p className="font-semibold">Nothing saved yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Tap the heart on any ad to keep it here.</p>
            <Link to="/search" className="mt-4 inline-block font-semibold text-primary hover:underline">
              Browse ads
            </Link>
          </div>
        ) : (
          <ListingGrid listings={wishlist.data} priorityCount={4} />
        )}
      </div>
    </div>
  );
}
