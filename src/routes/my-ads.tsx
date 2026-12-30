import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AuthButtons } from "@/components/auth-buttons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import { formatPosted, formatPrice } from "@/lib/categories";

export const Route = createFileRoute("/my-ads")({
  head: () => ({
    meta: [
      { title: "My ads — Vexora" },
      { name: "description", content: "Manage the ads you posted on Vexora." },
      { property: "og:title", content: "My ads — Vexora" },
      { property: "og:description", content: "Manage the ads you posted on Vexora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MyAdsPage,
});

function MyAdsPage() {
  const { data: session } = lovable.auth.useSession();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  const ads = useQuery({
    queryKey: ["my-ads", userId ?? ""],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("id,title,price_inr,city,image_url,created_at")
        .eq("user_id", userId ?? "")
        .order("created_at", { ascending: false });
      if (error) throw new Error("Could not load your ads");
      return data;
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("listings").delete().eq("id", id);
      if (error) throw new Error("Could not delete this ad");
    },
    onSuccess: () => {
      toast.success("Ad deleted");
      void queryClient.invalidateQueries({ queryKey: ["my-ads"] });
      void queryClient.invalidateQueries({ queryKey: ["listings"] });
      void queryClient.invalidateQueries({ queryKey: ["listing"] });
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">My ads</h1>
        <Button asChild>
          <Link to="/post">Post an ad</Link>
        </Button>
      </div>
      <div className="mt-6">
        {!userId ? (
          <div className="rounded-xl border border-dashed p-10">
            <p className="mb-4 font-semibold">Log in to see your ads.</p>
            <AuthButtons callbackURL="/my-ads" />
          </div>
        ) : ads.isError ? (
          <p role="alert" className="text-destructive">
            Your ads could not be loaded. Please refresh the page.
          </p>
        ) : ads.isPending ? (
          <p className="text-muted-foreground">Loading your ads…</p>
        ) : ads.data.length === 0 ? (
          <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
            You have not posted any ads yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {ads.data.map((ad) => (
              <li
                key={ad.id}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border bg-card p-3"
              >
                <div className="size-20 overflow-hidden rounded-lg bg-muted">
                  {ad.image_url && <img src={ad.image_url} alt="" loading="lazy" className="size-full object-cover" />}
                </div>
                <div className="min-w-0">
                  <Link
                    to="/item/$id"
                    params={{ id: ad.id }}
                    className="block truncate font-semibold hover:text-primary"
                  >
                    {ad.title}
                  </Link>
                  <p className="font-extrabold">{formatPrice(ad.price_inr)}</p>
                  <p className="text-xs text-muted-foreground">
                    {ad.city} · {formatPosted(ad.created_at)}
                  </p>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="icon" aria-label={`Delete ${ad.title}`}>
                      <Trash2 className="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this ad?</AlertDialogTitle>
                      <AlertDialogDescription>
                        "{ad.title}" will be removed from Vexora. This cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep it</AlertDialogCancel>
                      <AlertDialogAction onClick={() => remove.mutate(ad.id)}>Delete ad</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
