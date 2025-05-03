export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      calls: {
        Row: {
          call_id: string
          call_length: number | null
          cheslin_phone_number: string
          created_at: string
          from_number: string
          id: string
          metadata: Json | null
          reservation_success: boolean | null
          summary: string | null
          transcript: string | null
          updated_at: string | null
          user_id: string | null
          variables: Json | null
        }
        Insert: {
          call_id: string
          call_length?: number | null
          cheslin_phone_number: string
          created_at: string
          from_number: string
          id?: string
          metadata?: Json | null
          reservation_success?: boolean | null
          summary?: string | null
          transcript?: string | null
          updated_at?: string | null
          user_id?: string | null
          variables?: Json | null
        }
        Update: {
          call_id?: string
          call_length?: number | null
          cheslin_phone_number?: string
          created_at?: string
          from_number?: string
          id?: string
          metadata?: Json | null
          reservation_success?: boolean | null
          summary?: string | null
          transcript?: string | null
          updated_at?: string | null
          user_id?: string | null
          variables?: Json | null
        }
        Relationships: []
      }
      demo_calls: {
        Row: {
          created_at: string
          id: string
          ip_address: string | null
          phone_number: string
          successful: boolean | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address?: string | null
          phone_number: string
          successful?: boolean | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string | null
          phone_number?: string
          successful?: boolean | null
          user_agent?: string | null
        }
        Relationships: []
      }
      free_configurations: {
        Row: {
          booking_required_info: string | null
          booking_system: string | null
          business_name: string
          can_forward_call: boolean
          can_give_support: boolean
          can_make_booking: boolean
          can_speak_different_language: boolean
          created_at: string
          email: string | null
          forwarding_conditions: string | null
          forwarding_phone_number: string | null
          id: string
          phone_number: string
          service_description: string
          support_key_value_pairs: Json | null
          user_id: string | null
        }
        Insert: {
          booking_required_info?: string | null
          booking_system?: string | null
          business_name: string
          can_forward_call?: boolean
          can_give_support?: boolean
          can_make_booking?: boolean
          can_speak_different_language?: boolean
          created_at?: string
          email?: string | null
          forwarding_conditions?: string | null
          forwarding_phone_number?: string | null
          id?: string
          phone_number: string
          service_description: string
          support_key_value_pairs?: Json | null
          user_id?: string | null
        }
        Update: {
          booking_required_info?: string | null
          booking_system?: string | null
          business_name?: string
          can_forward_call?: boolean
          can_give_support?: boolean
          can_make_booking?: boolean
          can_speak_different_language?: boolean
          created_at?: string
          email?: string | null
          forwarding_conditions?: string | null
          forwarding_phone_number?: string | null
          id?: string
          phone_number?: string
          service_description?: string
          support_key_value_pairs?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      mock_calls: {
        Row: {
          call_length: number | null
          created_at: string
          from_number: string
          id: string
          reservation_success: boolean | null
          summary: string | null
          transcript: string | null
        }
        Insert: {
          call_length?: number | null
          created_at?: string
          from_number: string
          id?: string
          reservation_success?: boolean | null
          summary?: string | null
          transcript?: string | null
        }
        Update: {
          call_length?: number | null
          created_at?: string
          from_number?: string
          id?: string
          reservation_success?: boolean | null
          summary?: string | null
          transcript?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          company_name: string | null
          first_name: string | null
          id: string
          last_name: string | null
          updated_at: string | null
        }
        Insert: {
          company_name?: string | null
          first_name?: string | null
          id: string
          last_name?: string | null
          updated_at?: string | null
        }
        Update: {
          company_name?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      secrets: {
        Row: {
          created_at: string
          id: string
          name: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          value?: string
        }
        Relationships: []
      }
      stripe_customers: {
        Row: {
          attrs: Json | null
          created: string | null
          description: string | null
          email: string | null
          id: string | null
          name: string | null
        }
        Insert: {
          attrs?: Json | null
          created?: string | null
          description?: string | null
          email?: string | null
          id?: string | null
          name?: string | null
        }
        Update: {
          attrs?: Json | null
          created?: string | null
          description?: string | null
          email?: string | null
          id?: string | null
          name?: string | null
        }
        Relationships: []
      }
      stripe_subscriptions: {
        Row: {
          attrs: Json | null
          currency: string | null
          current_period_end: string | null
          current_period_start: string | null
          customer: string | null
          id: string | null
        }
        Insert: {
          attrs?: Json | null
          currency?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          customer?: string | null
          id?: string | null
        }
        Update: {
          attrs?: Json | null
          currency?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          customer?: string | null
          id?: string | null
        }
        Relationships: []
      }
      stripe_usage_reports: {
        Row: {
          call_id: string
          call_length: number
          id: string
          reported_at: string
          stripe_usage_record_id: string | null
          user_id: string
        }
        Insert: {
          call_id: string
          call_length: number
          id?: string
          reported_at?: string
          stripe_usage_record_id?: string | null
          user_id: string
        }
        Update: {
          call_id?: string
          call_length?: number
          id?: string
          reported_at?: string
          stripe_usage_record_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_calls"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "calls"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          basic_capabilities_greeting: string | null
          basic_capabilities_prompt: string | null
          basic_knowledgebase_id: string | null
          booking_notification_email: string | null
          booking_notification_phone: string | null
          booking_opening_hours: string | null
          booking_required_info: string | null
          booking_service_description: string | null
          cheslin_phone_number: string | null
          created_at: string | null
          credits_remaining: number
          enable_email_notifications: boolean | null
          enable_sms_notifications: boolean | null
          id: string
          is_advanced_ai: boolean | null
          is_paused: boolean | null
          knowledgebase_text: string | null
          normal_voicemail_id: string | null
          notification_email: string | null
          pathway_data: Json | null
          pathway_id: string | null
          simple_ai_prompt: string | null
          sms_notification_phone_number: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          support_files_paths: Json | null
          support_key_value_pairs: Json | null
          updated_at: string | null
          user_id: string
          voicemail_greeting: string | null
        }
        Insert: {
          basic_capabilities_greeting?: string | null
          basic_capabilities_prompt?: string | null
          basic_knowledgebase_id?: string | null
          booking_notification_email?: string | null
          booking_notification_phone?: string | null
          booking_opening_hours?: string | null
          booking_required_info?: string | null
          booking_service_description?: string | null
          cheslin_phone_number?: string | null
          created_at?: string | null
          credits_remaining?: number
          enable_email_notifications?: boolean | null
          enable_sms_notifications?: boolean | null
          id?: string
          is_advanced_ai?: boolean | null
          is_paused?: boolean | null
          knowledgebase_text?: string | null
          normal_voicemail_id?: string | null
          notification_email?: string | null
          pathway_data?: Json | null
          pathway_id?: string | null
          simple_ai_prompt?: string | null
          sms_notification_phone_number?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          support_files_paths?: Json | null
          support_key_value_pairs?: Json | null
          updated_at?: string | null
          user_id: string
          voicemail_greeting?: string | null
        }
        Update: {
          basic_capabilities_greeting?: string | null
          basic_capabilities_prompt?: string | null
          basic_knowledgebase_id?: string | null
          booking_notification_email?: string | null
          booking_notification_phone?: string | null
          booking_opening_hours?: string | null
          booking_required_info?: string | null
          booking_service_description?: string | null
          cheslin_phone_number?: string | null
          created_at?: string | null
          credits_remaining?: number
          enable_email_notifications?: boolean | null
          enable_sms_notifications?: boolean | null
          id?: string
          is_advanced_ai?: boolean | null
          is_paused?: boolean | null
          knowledgebase_text?: string | null
          normal_voicemail_id?: string | null
          notification_email?: string | null
          pathway_data?: Json | null
          pathway_id?: string | null
          simple_ai_prompt?: string | null
          sms_notification_phone_number?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          support_files_paths?: Json | null
          support_key_value_pairs?: Json | null
          updated_at?: string | null
          user_id?: string
          voicemail_greeting?: string | null
        }
        Relationships: []
      }
      webhook_calls: {
        Row: {
          call_data: Json
          id: string
          processed: boolean | null
          received_at: string
        }
        Insert: {
          call_data: Json
          id?: string
          processed?: boolean | null
          received_at?: string
        }
        Update: {
          call_data?: Json
          id?: string
          processed?: boolean | null
          received_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_http_extension: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      create_report_call_trigger: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      create_sms_notification_trigger: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      extract_reservation_success: {
        Args: { webhook_data: Json }
        Returns: boolean
      }
      insert_call_directly: {
        Args: {
          p_call_id: string
          p_cheslin_phone_number: string
          p_from_number: string
          p_call_length: number
          p_created_at: string
          p_transcript: string
          p_summary: string
          p_reservation_success: boolean
          p_variables: Json
          p_metadata: Json
        }
        Returns: Json
      }
      is_admin: {
        Args: { user_id: string }
        Returns: boolean
      }
      process_webhook: {
        Args: { webhook_data: Json }
        Returns: Json
      }
      test_http_extension: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      validate_and_process_webhook: {
        Args: { webhook_data: Json }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
