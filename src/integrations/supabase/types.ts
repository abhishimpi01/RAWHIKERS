export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_pages: {
        Row: {
          content: string
          created_at: string
          id: string
          image_url: string | null
          is_published: boolean
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      difficulty_levels: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      duration_categories: {
        Row: {
          created_at: string
          id: string
          max_days: number
          min_days: number
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          max_days: number
          min_days: number
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          max_days?: number
          min_days?: number
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      enquiries: {
        Row: {
          created_at: string
          deleted_at: string | null
          email: string
          full_name: string
          id: string
          message: string
          participants: number
          phone: string
          preferred_month: string | null
          reference_no: string
          status: Database["public"]["Enums"]["enquiry_status"]
          trek_id: string | null
          trek_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          email: string
          full_name: string
          id?: string
          message?: string
          participants?: number
          phone: string
          preferred_month?: string | null
          reference_no?: string
          status?: Database["public"]["Enums"]["enquiry_status"]
          trek_id?: string | null
          trek_name?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          email?: string
          full_name?: string
          id?: string
          message?: string
          participants?: number
          phone?: string
          preferred_month?: string | null
          reference_no?: string
          status?: Database["public"]["Enums"]["enquiry_status"]
          trek_id?: string | null
          trek_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiries_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiry_notes: {
        Row: {
          created_at: string
          created_by: string
          enquiry_id: string
          id: string
          note: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          enquiry_id: string
          id?: string
          note: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          enquiry_id?: string
          id?: string
          note?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiry_notes_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_items: {
        Row: {
          caption: string | null
          category: string
          created_at: string
          id: string
          is_published: boolean
          media_id: string
          sort_order: number
          trek_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          category: string
          created_at?: string
          id?: string
          is_published?: boolean
          media_id: string
          sort_order?: number
          trek_id?: string | null
          updated_at?: string
        }
        Update: {
          caption?: string | null
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          media_id?: string
          sort_order?: number
          trek_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_items_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_library"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_items_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      homepage_sections: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          id: string
          is_published: boolean
          key: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          is_published?: boolean
          key: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          is_published?: boolean
          key?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      media_library: {
        Row: {
          alt_text: string
          caption: string | null
          created_at: string
          id: string
          mime_type: string | null
          path: string | null
          size_bytes: number | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string
          caption?: string | null
          created_at?: string
          id?: string
          mime_type?: string | null
          path?: string | null
          size_bytes?: number | null
          updated_at?: string
          url: string
        }
        Update: {
          alt_text?: string
          caption?: string | null
          created_at?: string
          id?: string
          mime_type?: string | null
          path?: string | null
          size_bytes?: number | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      months: {
        Row: {
          created_at: string
          id: string
          month_number: number
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          month_number: number
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          month_number?: number
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      regions: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      seasons: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          email: string | null
          hero_stats: NonNullable<Json>
          id: string
          instagram: string | null
          latitude: number | null
          longitude: number | null
          meta_description: string | null
          meta_title: string | null
          office_address: string | null
          og_image_url: string | null
          phone: string | null
          singleton: boolean
          site_name: string
          tagline: string | null
          updated_at: string
          whatsapp: string | null
          youtube: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          hero_stats?: NonNullable<Json>
          id?: string
          instagram?: string | null
          latitude?: number | null
          longitude?: number | null
          meta_description?: string | null
          meta_title?: string | null
          office_address?: string | null
          og_image_url?: string | null
          phone?: string | null
          singleton?: boolean
          site_name: string
          tagline?: string | null
          updated_at?: string
          whatsapp?: string | null
          youtube?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          hero_stats?: NonNullable<Json>
          id?: string
          instagram?: string | null
          latitude?: number | null
          longitude?: number | null
          meta_description?: string | null
          meta_title?: string | null
          office_address?: string | null
          og_image_url?: string | null
          phone?: string | null
          singleton?: boolean
          site_name?: string
          tagline?: string | null
          updated_at?: string
          whatsapp?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      states: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          author_name: string
          avatar_url: string | null
          created_at: string
          id: string
          is_published: boolean
          quote: string
          rating: number
          sort_order: number
          trek_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name: string
          avatar_url?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          quote: string
          rating?: number
          sort_order?: number
          trek_name?: string | null
          updated_at?: string
        }
        Update: {
          author_name?: string
          avatar_url?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          quote?: string
          rating?: number
          sort_order?: number
          trek_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      trek_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      trek_departures: {
        Row: {
          created_at: string
          end_date: string
          id: string
          is_published: boolean
          notes: string | null
          price: number | null
          start_date: string
          trek_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          is_published?: boolean
          notes?: string | null
          price?: number | null
          start_date: string
          trek_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          is_published?: boolean
          notes?: string | null
          price?: number | null
          start_date?: string
          trek_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trek_departures_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      trek_exclusions: {
        Row: {
          created_at: string
          id: string
          sort_order: number
          text: string
          trek_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          sort_order?: number
          text: string
          trek_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          sort_order?: number
          text?: string
          trek_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trek_exclusions_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      trek_faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          question: string
          sort_order: number
          trek_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          question: string
          sort_order?: number
          trek_id: string
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          question?: string
          sort_order?: number
          trek_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trek_faqs_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      trek_highlights: {
        Row: {
          created_at: string
          id: string
          sort_order: number
          text: string
          trek_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          sort_order?: number
          text: string
          trek_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          sort_order?: number
          text?: string
          trek_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trek_highlights_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      trek_images: {
        Row: {
          created_at: string
          id: string
          media_id: string
          sort_order: number
          trek_id: string
          type: Database["public"]["Enums"]["trek_image_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          media_id: string
          sort_order?: number
          trek_id: string
          type?: Database["public"]["Enums"]["trek_image_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          media_id?: string
          sort_order?: number
          trek_id?: string
          type?: Database["public"]["Enums"]["trek_image_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trek_images_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_library"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trek_images_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      trek_inclusions: {
        Row: {
          created_at: string
          id: string
          sort_order: number
          text: string
          trek_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          sort_order?: number
          text: string
          trek_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          sort_order?: number
          text?: string
          trek_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trek_inclusions_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      trek_itineraries: {
        Row: {
          created_at: string
          day_number: number
          description: string
          distance_km: number | null
          duration_label: string | null
          end_altitude_ft: number | null
          id: string
          image_url: string | null
          route: string
          start_altitude_ft: number | null
          title: string
          trek_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_number: number
          description?: string
          distance_km?: number | null
          duration_label?: string | null
          end_altitude_ft?: number | null
          id?: string
          image_url?: string | null
          route: string
          start_altitude_ft?: number | null
          title: string
          trek_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_number?: number
          description?: string
          distance_km?: number | null
          duration_label?: string | null
          end_altitude_ft?: number | null
          id?: string
          image_url?: string | null
          route?: string
          start_altitude_ft?: number | null
          title?: string
          trek_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trek_itineraries_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      trek_months: {
        Row: {
          created_at: string
          id: string
          month_id: string
          trek_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          month_id: string
          trek_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          month_id?: string
          trek_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trek_months_month_id_fkey"
            columns: ["month_id"]
            isOneToOne: false
            referencedRelation: "months"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trek_months_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      trek_seasons: {
        Row: {
          created_at: string
          id: string
          season_id: string
          trek_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          season_id: string
          trek_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          season_id?: string
          trek_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trek_seasons_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trek_seasons_trek_id_fkey"
            columns: ["trek_id"]
            isOneToOne: false
            referencedRelation: "treks"
            referencedColumns: ["id"]
          },
        ]
      }
      treks: {
        Row: {
          accommodation: string | null
          activity: string
          category_id: string | null
          created_at: string
          deleted_at: string | null
          difficulty_id: string | null
          distance_km: number | null
          duration_days: number
          end_point: string | null
          featured_order: number
          id: string
          is_featured: boolean
          location: string
          max_altitude_ft: number | null
          max_altitude_label: string | null
          meals: string | null
          meta_description: string | null
          meta_title: string | null
          name: string
          overview: string
          preparation: NonNullable<Json>
          region_id: string | null
          short_description: string
          slug: string
          start_point: string | null
          starting_price: number
          state_id: string | null
          status: Database["public"]["Enums"]["trek_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accommodation?: string | null
          activity?: string
          category_id?: string | null
          created_at?: string
          deleted_at?: string | null
          difficulty_id?: string | null
          distance_km?: number | null
          duration_days: number
          end_point?: string | null
          featured_order?: number
          id?: string
          is_featured?: boolean
          location: string
          max_altitude_ft?: number | null
          max_altitude_label?: string | null
          meals?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name: string
          overview?: string
          preparation?: NonNullable<Json>
          region_id?: string | null
          short_description?: string
          slug: string
          start_point?: string | null
          starting_price: number
          state_id?: string | null
          status?: Database["public"]["Enums"]["trek_status"]
          updated_at?: string
        }
        Update: {
          accommodation?: string | null
          activity?: string
          category_id?: string | null
          created_at?: string
          deleted_at?: string | null
          difficulty_id?: string | null
          distance_km?: number | null
          duration_days?: number
          end_point?: string | null
          featured_order?: number
          id?: string
          is_featured?: boolean
          location?: string
          max_altitude_ft?: number | null
          max_altitude_label?: string | null
          meals?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name?: string
          overview?: string
          preparation?: NonNullable<Json>
          region_id?: string | null
          short_description?: string
          slug?: string
          start_point?: string | null
          starting_price?: number
          state_id?: string | null
          status?: Database["public"]["Enums"]["trek_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "treks_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "trek_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treks_difficulty_id_fkey"
            columns: ["difficulty_id"]
            isOneToOne: false
            referencedRelation: "difficulty_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treks_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treks_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "editor"
      enquiry_status: "new" | "contacted" | "closed" | "spam"
      trek_image_type: "cover" | "banner" | "gallery"
      trek_status: "draft" | "published" | "archived"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "editor"],
      enquiry_status: ["new", "contacted", "closed", "spam"],
      trek_image_type: ["cover", "banner", "gallery"],
      trek_status: ["draft", "published", "archived"],
    },
  },
} as const
