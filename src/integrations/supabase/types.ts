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
      complaints: {
        Row: {
          address: string
          amount: string
          complaint_type: string
          created_at: string
          customer_request: string
          detail: string
          document_number: string
          email: string
          full_name: string
          id: string
          item_description: string
          item_type: string
          origin: string
          phone: string
          privacy_accepted: boolean
          record_number: string
          status: Database["public"]["Enums"]["complaint_status"]
        }
        ComputedFields: never
        Insert: {
          address: string
          amount?: string
          complaint_type: string
          created_at?: string
          customer_request: string
          detail: string
          document_number: string
          email: string
          full_name: string
          id?: string
          item_description: string
          item_type: string
          origin?: string
          phone: string
          privacy_accepted?: boolean
          record_number?: string
          status?: Database["public"]["Enums"]["complaint_status"]
        }
        Update: {
          address?: string
          amount?: string
          complaint_type?: string
          created_at?: string
          customer_request?: string
          detail?: string
          document_number?: string
          email?: string
          full_name?: string
          id?: string
          item_description?: string
          item_type?: string
          origin?: string
          phone?: string
          privacy_accepted?: boolean
          record_number?: string
          status?: Database["public"]["Enums"]["complaint_status"]
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string
          created_at: string
          customer_name: string
          district: string
          free_delivery: boolean
          id: string
          items: NonNullable<Json>
          origin: string
          privacy_accepted: boolean
          status: Database["public"]["Enums"]["lead_status"]
          total: number
          total_jars: number
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          customer_name: string
          district: string
          free_delivery?: boolean
          id?: string
          items?: NonNullable<Json>
          origin?: string
          privacy_accepted?: boolean
          status?: Database["public"]["Enums"]["lead_status"]
          total?: number
          total_jars?: number
        }
        Update: {
          address?: string
          created_at?: string
          customer_name?: string
          district?: string
          free_delivery?: boolean
          id?: string
          items?: NonNullable<Json>
          origin?: string
          privacy_accepted?: boolean
          status?: Database["public"]["Enums"]["lead_status"]
          total?: number
          total_jars?: number
        }
        Relationships: []
      }
      quote_requests: {
        Row: {
          approx_quantity: string
          business_name: string
          business_type: string
          city: string
          contact_name: string
          created_at: string
          id: string
          message: string
          origin: string
          presentation: string
          privacy_accepted: boolean
          status: Database["public"]["Enums"]["lead_status"]
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          approx_quantity: string
          business_name: string
          business_type: string
          city: string
          contact_name: string
          created_at?: string
          id?: string
          message?: string
          origin?: string
          presentation: string
          privacy_accepted?: boolean
          status?: Database["public"]["Enums"]["lead_status"]
          whatsapp: string
        }
        Update: {
          approx_quantity?: string
          business_name?: string
          business_type?: string
          city?: string
          contact_name?: string
          created_at?: string
          id?: string
          message?: string
          origin?: string
          presentation?: string
          privacy_accepted?: boolean
          status?: Database["public"]["Enums"]["lead_status"]
          whatsapp?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
      complaint_status: "pendiente" | "atendido"
      lead_status: "nuevo" | "contactado" | "cotizado" | "vendido" | "perdido"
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
      app_role: ["admin"],
      complaint_status: ["pendiente", "atendido"],
      lead_status: ["nuevo", "contactado", "cotizado", "vendido", "perdido"],
    },
  },
} as const
