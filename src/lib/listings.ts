import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

const SUMMARY = "id,user_id,title,description,price_inr,category,city,image_url,created_at";

export type ListingSummary = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price_inr: number;
  category: string;
  city: string;
  image_url: string | null;
  created_at: string;
};

export type ListingFilters = {
  q?: string | undefined;
  category?: string | undefined;
  city?: string | undefined;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const listingsQuery = (filters: ListingFilters = {}) =>
  queryOptions({
    queryKey: ["listings", filters.q ?? "", filters.category ?? "", filters.city ?? ""],
    queryFn: async (): Promise<ListingSummary[]> => {
      let query = supabase.from("listings").select(SUMMARY);
      // % and _ are wildcards in a search pattern, so they are removed from what the visitor typed.
      const text = (filters.q ?? "").replace(/[%_\\]/g, " ").trim();
      if (text) query = query.ilike("title", `%${text}%`);
      if (filters.category) query = query.eq("category", filters.category);
      if (filters.city) query = query.eq("city", filters.city);
      const { data, error } = await query
        .order("created_at", { ascending: false })
        .order("id")
        .limit(60);
      if (error) throw new Error("Could not load ads");
      return data;
    },
  });

export const listingQuery = (id: string) =>
  queryOptions({
    queryKey: ["listing", id],
    queryFn: async () => {
      if (!UUID.test(id)) return null;
      const { data, error } = await supabase.from("listings").select("*").eq("id", id).maybeSingle();
      if (error) throw new Error("Could not load this ad");
      return data;
    },
  });
