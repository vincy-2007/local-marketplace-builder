import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";

export function useFavorites() {
  const { data: session } = lovable.auth.useSession();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  const saved = useQuery({
    queryKey: ["favorites", userId ?? ""],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("favorites").select("listing_id");
      if (error) throw new Error("Could not load your wishlist");
      return data.map((row) => row.listing_id);
    },
  });

  const toggle = useMutation({
    mutationFn: async (listingId: string) => {
      if (!userId) throw new Error("Log in to save ads to your wishlist");
      if (saved.data?.includes(listingId)) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", userId)
          .eq("listing_id", listingId);
        if (error) throw new Error("Could not remove this ad from your wishlist");
        return false;
      }
      const { error } = await supabase
        .from("favorites")
        .insert({ user_id: userId, listing_id: listingId });
      if (error) throw new Error("Could not save this ad");
      return true;
    },
    onSuccess: (added) => {
      toast.success(added ? "Saved to your wishlist" : "Removed from your wishlist");
      void queryClient.invalidateQueries({ queryKey: ["favorites"] });
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (error) => toast.error(error.message),
  });

  return {
    isSaved: (listingId: string) => saved.data?.includes(listingId) ?? false,
    toggle: (listingId: string) => toggle.mutate(listingId),
  };
}
