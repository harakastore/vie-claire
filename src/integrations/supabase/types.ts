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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      activity_history: {
        Row: {
          action: string
          after_data: Json | null
          before_data: Json | null
          id: string
          occurred_at: string
          record_id: string
          section: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          after_data?: Json | null
          before_data?: Json | null
          id?: string
          occurred_at?: string
          record_id: string
          section: string
          user_id: string
        }
        Update: {
          action?: string
          after_data?: Json | null
          before_data?: Json | null
          id?: string
          occurred_at?: string
          record_id?: string
          section?: string
          user_id?: string
        }
        Relationships: []
      }
      autocomplete_library: {
        Row: {
          field_type: string
          id: string
          last_used_at: string
          user_id: string
          value: string
        }
        ComputedFields: never
        Insert: {
          field_type: string
          id?: string
          last_used_at?: string
          user_id: string
          value: string
        }
        Update: {
          field_type?: string
          id?: string
          last_used_at?: string
          user_id?: string
          value?: string
        }
        Relationships: []
      }
      block_recurring_logs: {
        Row: {
          created_at: string
          day_date: string
          id: string
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_date: string
          id?: string
          task_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          day_date?: string
          id?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "block_recurring_logs_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "block_recurring_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      block_recurring_tasks: {
        Row: {
          active: boolean
          block_key: string
          color: string
          created_at: string
          days_of_week: number[] | null
          habit_id: string | null
          id: string
          scheduled_time: string | null
          sort_order: number
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          block_key: string
          color?: string
          created_at?: string
          days_of_week?: number[] | null
          habit_id?: string | null
          id?: string
          scheduled_time?: string | null
          sort_order?: number
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          block_key?: string
          color?: string
          created_at?: string
          days_of_week?: number[] | null
          habit_id?: string | null
          id?: string
          scheduled_time?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "block_recurring_tasks_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "daily_habits"
            referencedColumns: ["id"]
          },
        ]
      }
      cabinet_marketing_strategies: {
        Row: {
          created_at: string
          description: string | null
          id: string
          order_index: number
          priority: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          priority?: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          priority?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cabinet_roadmap: {
        Row: {
          created_at: string
          description: string | null
          id: string
          order_index: number
          status: string
          target_date: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          status?: string
          target_date?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          status?: string
          target_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cabinet_tasks: {
        Row: {
          created_at: string
          description: string | null
          frequency: string | null
          id: string
          order_index: number
          priority: string | null
          status: string
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          frequency?: string | null
          id?: string
          order_index?: number
          priority?: string | null
          status?: string
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          frequency?: string | null
          id?: string
          order_index?: number
          priority?: string | null
          status?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cabinet_vision: {
        Row: {
          updated_at: string
          user_id: string
          vision_text: string
        }
        ComputedFields: never
        Insert: {
          updated_at?: string
          user_id: string
          vision_text?: string
        }
        Update: {
          updated_at?: string
          user_id?: string
          vision_text?: string
        }
        Relationships: []
      }
      cnss_config: {
        Row: {
          total_due: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          total_due?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          total_due?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cnss_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          note: string | null
          paid_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          note?: string | null
          paid_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          note?: string | null
          paid_at?: string
          user_id?: string
        }
        Relationships: []
      }
      credit_payments: {
        Row: {
          amount: number
          created_at: string
          credit_id: string
          id: string
          method: string
          paid_at: string
          reference: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          credit_id: string
          id?: string
          method?: string
          paid_at: string
          reference?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          credit_id?: string
          id?: string
          method?: string
          paid_at?: string
          reference?: string | null
          user_id?: string
        }
        Relationships: []
      }
      credits: {
        Row: {
          amount: number | null
          created_at: string
          credit_date: string | null
          credit_type: string
          end_date: string | null
          id: string
          lender: string | null
          monthly_payment: number | null
          name: string | null
          notes: string | null
          paid_amount: number | null
          payment_method: string
          person_name: string | null
          sector: string
          start_date: string | null
          status: string
          total_amount: number | null
          updated_at: string
          urgency: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          credit_date?: string | null
          credit_type?: string
          end_date?: string | null
          id?: string
          lender?: string | null
          monthly_payment?: number | null
          name?: string | null
          notes?: string | null
          paid_amount?: number | null
          payment_method?: string
          person_name?: string | null
          sector?: string
          start_date?: string | null
          status?: string
          total_amount?: number | null
          updated_at?: string
          urgency?: string
          user_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          credit_date?: string | null
          credit_type?: string
          end_date?: string | null
          id?: string
          lender?: string | null
          monthly_payment?: number | null
          name?: string | null
          notes?: string | null
          paid_amount?: number | null
          payment_method?: string
          person_name?: string | null
          sector?: string
          start_date?: string | null
          status?: string
          total_amount?: number | null
          updated_at?: string
          urgency?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_block_overrides: {
        Row: {
          block_key: string
          created_at: string
          day_date: string
          end_time: string | null
          id: string
          start_time: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          block_key: string
          created_at?: string
          day_date: string
          end_time?: string | null
          id?: string
          start_time?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          block_key?: string
          created_at?: string
          day_date?: string
          end_time?: string | null
          id?: string
          start_time?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_day_themes: {
        Row: {
          created_at: string
          day_date: string
          id: string
          theme: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_date: string
          id?: string
          theme?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          day_date?: string
          id?: string
          theme?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_habit_logs: {
        Row: {
          completed: boolean
          created_at: string
          day_date: string
          habit_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          day_date: string
          habit_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          day_date?: string
          habit_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "daily_habits"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_habits: {
        Row: {
          active: boolean
          category: string
          created_at: string
          days_of_week: number[] | null
          id: string
          sort_order: number
          sub_category: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          created_at?: string
          days_of_week?: number[] | null
          id?: string
          sort_order?: number
          sub_category?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          days_of_week?: number[] | null
          id?: string
          sort_order?: number
          sub_category?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_tasks: {
        Row: {
          block: string
          completed: boolean
          created_at: string
          day_date: string
          id: string
          priority: string
          scheduled_time: string | null
          sort_order: number
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          block?: string
          completed?: boolean
          created_at?: string
          day_date: string
          id?: string
          priority?: string
          scheduled_time?: string | null
          sort_order?: number
          title: string
          user_id: string
        }
        Update: {
          block?: string
          completed?: boolean
          created_at?: string
          day_date?: string
          id?: string
          priority?: string
          scheduled_time?: string | null
          sort_order?: number
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      dca_assets: {
        Row: {
          created_at: string
          currency: string
          day_of_month: number
          id: string
          monthly_amount: number
          name: string
          notes: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          day_of_month?: number
          id?: string
          monthly_amount?: number
          name: string
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          day_of_month?: number
          id?: string
          monthly_amount?: number
          name?: string
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dca_contributions: {
        Row: {
          amount: number
          asset_id: string
          contributed_at: string
          created_at: string
          id: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          asset_id: string
          contributed_at?: string
          created_at?: string
          id?: string
          note?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          asset_id?: string
          contributed_at?: string
          created_at?: string
          id?: string
          note?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dca_contributions_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "dca_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          date: string
          id: string
          notes: string | null
          sector: string
          updated_at: string
          user_id: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string | null
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          sector?: string
          updated_at?: string
          user_id: string
          vendor?: string | null
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          sector?: string
          updated_at?: string
          user_id?: string
          vendor?: string | null
        }
        Relationships: []
      }
      goals: {
        Row: {
          category: string | null
          created_at: string
          end_date: string | null
          id: string
          month: number | null
          progress: number
          start_date: string | null
          status: string
          title: string
          type: string
          updated_at: string
          user_id: string
          week_start: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          month?: number | null
          progress?: number
          start_date?: string | null
          status?: string
          title: string
          type?: string
          updated_at?: string
          user_id: string
          week_start?: string | null
          year?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          month?: number | null
          progress?: number
          start_date?: string | null
          status?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
          week_start?: string | null
          year?: number | null
        }
        Relationships: []
      }
      goals_2027_plan: {
        Row: {
          sections: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          sections?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          sections?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      habit_logs: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          habit_id: string
          id: string
          month: number
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          habit_id: string
          id?: string
          month: number
          user_id: string
          year: number
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          habit_id?: string
          id?: string
          month?: number
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          active: boolean
          created_at: string
          frequency: string
          id: string
          sector: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          frequency?: string
          id?: string
          sector?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          frequency?: string
          id?: string
          sector?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      hp_challenge: {
        Row: {
          challenge_start: string
          created_at: string
          day_number: number
          deficit: boolean
          fajr: boolean
          id: string
          sport: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_start: string
          created_at?: string
          day_number: number
          deficit?: boolean
          fajr?: boolean
          id?: string
          sport?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          challenge_start?: string
          created_at?: string
          day_number?: number
          deficit?: boolean
          fajr?: boolean
          id?: string
          sport?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      hp_config: {
        Row: {
          created_at: string
          days_count: number
          id: string
          obj1_label: string
          obj2_label: string
          obj3_label: string
          start_date: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days_count?: number
          id?: string
          obj1_label?: string
          obj2_label?: string
          obj3_label?: string
          start_date?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          days_count?: number
          id?: string
          obj1_label?: string
          obj2_label?: string
          obj3_label?: string
          start_date?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      hp_daily: {
        Row: {
          cost_per_lead: number | null
          created_at: string
          day_date: string
          deep_work_done: boolean
          id: string
          leads_count: number | null
          no_social_done: boolean
          notes: string | null
          priority1_done: boolean
          priority1_title: string | null
          priority2_done: boolean
          priority2_title: string | null
          priority3_done: boolean
          priority3_title: string | null
          revenue: number | null
          salat_done: boolean
          sport_done: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cost_per_lead?: number | null
          created_at?: string
          day_date: string
          deep_work_done?: boolean
          id?: string
          leads_count?: number | null
          no_social_done?: boolean
          notes?: string | null
          priority1_done?: boolean
          priority1_title?: string | null
          priority2_done?: boolean
          priority2_title?: string | null
          priority3_done?: boolean
          priority3_title?: string | null
          revenue?: number | null
          salat_done?: boolean
          sport_done?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          cost_per_lead?: number | null
          created_at?: string
          day_date?: string
          deep_work_done?: boolean
          id?: string
          leads_count?: number | null
          no_social_done?: boolean
          notes?: string | null
          priority1_done?: boolean
          priority1_title?: string | null
          priority2_done?: boolean
          priority2_title?: string | null
          priority3_done?: boolean
          priority3_title?: string | null
          revenue?: number | null
          salat_done?: boolean
          sport_done?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      learning_items: {
        Row: {
          category: string
          completed_at: string | null
          created_at: string
          id: string
          notes: string | null
          order_index: number
          resource_url: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          order_index?: number
          resource_url?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          order_index?: number
          resource_url?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      life_mission: {
        Row: {
          mission_text: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          mission_text?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          mission_text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meal_items: {
        Row: {
          created_at: string
          id: string
          kcal: number
          meal_id: string
          name: string
          protein_g: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kcal?: number
          meal_id: string
          name: string
          protein_g?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kcal?: number
          meal_id?: string
          name?: string
          protein_g?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meal_items_meal_id_fkey"
            columns: ["meal_id"]
            isOneToOne: false
            referencedRelation: "meals"
            referencedColumns: ["id"]
          },
        ]
      }
      meals: {
        Row: {
          completed: boolean
          created_at: string
          day_date: string
          id: string
          meal_type: string
          sort_order: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          day_date: string
          id?: string
          meal_type: string
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          day_date?: string
          id?: string
          meal_type?: string
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      mission_boards: {
        Row: {
          color: string
          created_at: string
          display: string
          id: string
          items: NonNullable<Json>
          sort_order: number
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          display?: string
          id?: string
          items?: NonNullable<Json>
          sort_order?: number
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          display?: string
          id?: string
          items?: NonNullable<Json>
          sort_order?: number
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          date: string
          id: string
          invoice_count: number | null
          notes: string | null
          paid_amount: number
          reference: string | null
          status: string
          supplier_id: string | null
          supplier_name: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          date?: string
          id?: string
          invoice_count?: number | null
          notes?: string | null
          paid_amount?: number
          reference?: string | null
          status?: string
          supplier_id?: string | null
          supplier_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          date?: string
          id?: string
          invoice_count?: number | null
          notes?: string | null
          paid_amount?: number
          reference?: string | null
          status?: string
          supplier_id?: string | null
          supplier_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      personal_items: {
        Row: {
          created_at: string
          description: string | null
          id: string
          order_index: number
          priority: string | null
          status: string
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          priority?: string | null
          status?: string
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          priority?: string | null
          status?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      responsibilities: {
        Row: {
          active: boolean
          block_key: string
          category: string
          color: string
          created_at: string
          days_of_week: number[]
          end_date: string | null
          frequency: string
          id: string
          kind: string
          scheduled_time: string | null
          selected_dates: string[]
          start_date: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          block_key?: string
          category?: string
          color?: string
          created_at?: string
          days_of_week?: number[]
          end_date?: string | null
          frequency?: string
          id?: string
          kind?: string
          scheduled_time?: string | null
          selected_dates?: string[]
          start_date: string
          title: string
          user_id: string
        }
        Update: {
          active?: boolean
          block_key?: string
          category?: string
          color?: string
          created_at?: string
          days_of_week?: number[]
          end_date?: string | null
          frequency?: string
          id?: string
          kind?: string
          scheduled_time?: string | null
          selected_dates?: string[]
          start_date?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      responsibility_logs: {
        Row: {
          completed: boolean
          day_date: string
          id: string
          responsibility_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          day_date: string
          id?: string
          responsibility_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          day_date?: string
          id?: string
          responsibility_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "responsibility_logs_responsibility_id_fkey"
            columns: ["responsibility_id"]
            isOneToOne: false
            referencedRelation: "responsibilities"
            referencedColumns: ["id"]
          },
        ]
      }
      revenues: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          date: string
          id: string
          notes: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string | null
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          date?: string
          id?: string
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      routine_meals: {
        Row: {
          created_at: string
          id: string
          kcal: number | null
          name: string
          notes: string | null
          protein_g: number | null
          slot: string
          sort_order: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kcal?: number | null
          name: string
          notes?: string | null
          protein_g?: number | null
          slot: string
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kcal?: number | null
          name?: string
          notes?: string | null
          protein_g?: number | null
          slot?: string
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      routine_schedule: {
        Row: {
          created_at: string
          end_time: string | null
          id: string
          label: string
          notes: string | null
          sort_order: number
          start_time: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_time?: string | null
          id?: string
          label: string
          notes?: string | null
          sort_order?: number
          start_time?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          end_time?: string | null
          id?: string
          label?: string
          notes?: string | null
          sort_order?: number
          start_time?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      salat_times: {
        Row: {
          asr: string
          created_at: string
          dhuhr: string
          fajr: string
          id: string
          isha: string
          maghrib: string
          month: number
          updated_at: string
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          asr?: string
          created_at?: string
          dhuhr?: string
          fajr?: string
          id?: string
          isha?: string
          maghrib?: string
          month: number
          updated_at?: string
          user_id: string
          year: number
        }
        Update: {
          asr?: string
          created_at?: string
          dhuhr?: string
          fajr?: string
          id?: string
          isha?: string
          maghrib?: string
          month?: number
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: []
      }
      sport_disciplines: {
        Row: {
          created_at: string
          id: string
          name: string
          notes: string | null
          type: string
          unit: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          type?: string
          unit?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          type?: string
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sport_records: {
        Row: {
          created_at: string
          discipline_id: string
          id: string
          note: string | null
          recorded_at: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discipline_id: string
          id?: string
          note?: string | null
          recorded_at?: string
          user_id: string
          value: number
        }
        Update: {
          created_at?: string
          discipline_id?: string
          id?: string
          note?: string | null
          recorded_at?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "sport_records_discipline_id_fkey"
            columns: ["discipline_id"]
            isOneToOne: false
            referencedRelation: "sport_disciplines"
            referencedColumns: ["id"]
          },
        ]
      }
      sunday_reviews: {
        Row: {
          entries: NonNullable<Json>
          goal_year: number
          reviewed: boolean
          sunday: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          entries?: NonNullable<Json>
          goal_year: number
          reviewed?: boolean
          sunday: string
          user_id: string
        }
        Update: {
          entries?: NonNullable<Json>
          goal_year?: number
          reviewed?: boolean
          sunday?: string
          user_id?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          balance: number | null
          created_at: string
          id: string
          name: string
          phone: string | null
          rib: string | null
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number | null
          created_at?: string
          id?: string
          name: string
          phone?: string | null
          rib?: string | null
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number | null
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
          rib?: string | null
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          category: string | null
          created_at: string
          due_date: string | null
          id: string
          priority: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          priority?: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          priority?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_plans: {
        Row: {
          plan_key: string
          sections: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          plan_key: string
          sections?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          plan_key?: string
          sections?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weekly_sports: {
        Row: {
          completed: boolean
          created_at: string
          day_index: number
          id: string
          kcal_burned: number | null
          kcal_eaten: number | null
          kcal_logged: boolean
          program: string
          sport_time: string | null
          updated_at: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          day_index: number
          id?: string
          kcal_burned?: number | null
          kcal_eaten?: number | null
          kcal_logged?: boolean
          program?: string
          sport_time?: string | null
          updated_at?: string
          user_id: string
          week_start: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          day_index?: number
          id?: string
          kcal_burned?: number | null
          kcal_eaten?: number | null
          kcal_logged?: boolean
          program?: string
          sport_time?: string | null
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
      weight_goal: {
        Row: {
          created_at: string
          id: string
          start_date: string
          start_weight_kg: number
          target_date: string
          target_weight_kg: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          start_date: string
          start_weight_kg: number
          target_date: string
          target_weight_kg: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          start_date?: string
          start_weight_kg?: number
          target_date?: string
          target_weight_kg?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weight_logs: {
        Row: {
          created_at: string
          id: string
          log_date: string
          user_id: string
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          log_date: string
          user_id: string
          weight_kg: number
        }
        Update: {
          created_at?: string
          id?: string
          log_date?: string
          user_id?: string
          weight_kg?: number
        }
        Relationships: []
      }
      work_sessions: {
        Row: {
          created_at: string
          duration_seconds: number | null
          ended_at: string | null
          id: string
          note: string | null
          started_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          note?: string | null
          started_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          note?: string | null
          started_at?: string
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
      correct_credit_payment: {
        Args: {
          p_amount: number
          p_date: string
          p_method?: string
          p_payment_id: string
          p_reference?: string
        }
        Returns: {
          amount: number | null
          created_at: string
          credit_date: string | null
          credit_type: string
          end_date: string | null
          id: string
          lender: string | null
          monthly_payment: number | null
          name: string | null
          notes: string | null
          paid_amount: number | null
          payment_method: string
          person_name: string | null
          sector: string
          start_date: string | null
          status: string
          total_amount: number | null
          updated_at: string
          urgency: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "credits"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_credit_payment: {
        Args: {
          p_amount: number
          p_credit_id: string
          p_date: string
          p_method?: string
          p_reference?: string
        }
        Returns: {
          amount: number | null
          created_at: string
          credit_date: string | null
          credit_type: string
          end_date: string | null
          id: string
          lender: string | null
          monthly_payment: number | null
          name: string | null
          notes: string | null
          paid_amount: number | null
          payment_method: string
          person_name: string | null
          sector: string
          start_date: string | null
          status: string
          total_amount: number | null
          updated_at: string
          urgency: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "credits"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      sunday_check_stats: { Args: { p_year: number }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
