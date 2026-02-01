import { supabase } from "@/integrations/supabase/client";

export type BookInput = {
  title: string;
  author: string;
  genre: string;
  description?: string;
  isbn?: string;
  publication_year?: number;
  cover_url?: string;
  rent_price?: number;
  buy_price?: number;
  total_copies?: number;
  available_copies?: number;
};

export const booksService = {
  async list() {
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .order("title");
    if (error) throw error;
    return data || [];
  },

  async create(values: BookInput) {
    const { data, error } = await supabase
      .from("books")
      .insert(values)
      .select("*")
      .single();
    if (error) throw error;
    return data;
  },

  async update(id: string, values: Partial<BookInput>) {
    const { data, error } = await supabase
      .from("books")
      .update(values)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string) {
    const { error } = await supabase
      .from("books")
      .delete()
      .eq("id", id);
    if (error) throw error;
    return true;
  }
};
