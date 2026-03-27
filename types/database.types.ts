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
      families: {
        Row: {
          id: string
          name: string
          invite_code: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          invite_code?: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          invite_code?: string
          created_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'admin' | 'member'
          family_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'member'
          family_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'member'
          family_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'profiles_family_id_fkey'
            columns: ['family_id']
            isOneToOne: false
            referencedRelation: 'families'
            referencedColumns: ['id']
          }
        ]
      }
      shopping_items: {
        Row: {
          id: string
          family_id: string
          name: string
          quantity: string | null
          category: string | null
          is_bought: boolean
          bought_at: string | null
          price: number | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          name: string
          quantity?: string | null
          category?: string | null
          is_bought?: boolean
          bought_at?: string | null
          price?: number | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          name?: string
          quantity?: string | null
          category?: string | null
          is_bought?: boolean
          bought_at?: string | null
          price?: number | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'shopping_items_family_id_fkey'
            columns: ['family_id']
            isOneToOne: false
            referencedRelation: 'families'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'shopping_items_created_by_fkey'
            columns: ['created_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      shopping_history: {
        Row: {
          id: string
          family_id: string
          name: string
          category: string | null
          count: number
        }
        Insert: {
          id?: string
          family_id: string
          name: string
          category?: string | null
          count?: number
        }
        Update: {
          id?: string
          family_id?: string
          name?: string
          category?: string | null
          count?: number
        }
        Relationships: [
          {
            foreignKeyName: 'shopping_history_family_id_fkey'
            columns: ['family_id']
            isOneToOne: false
            referencedRelation: 'families'
            referencedColumns: ['id']
          }
        ]
      }
      tasks: {
        Row: {
          id: string
          family_id: string
          title: string
          description: string | null
          due_date: string | null
          status: 'todo' | 'in_progress' | 'done'
          priority: 'low' | 'medium' | 'high'
          assigned_to: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          title: string
          description?: string | null
          due_date?: string | null
          status?: 'todo' | 'in_progress' | 'done'
          priority?: 'low' | 'medium' | 'high'
          assigned_to?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          title?: string
          description?: string | null
          due_date?: string | null
          status?: 'todo' | 'in_progress' | 'done'
          priority?: 'low' | 'medium' | 'high'
          assigned_to?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'tasks_family_id_fkey'
            columns: ['family_id']
            isOneToOne: false
            referencedRelation: 'families'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tasks_assigned_to_fkey'
            columns: ['assigned_to']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      events: {
        Row: {
          id: string
          family_id: string
          title: string
          description: string | null
          start_date: string
          end_date: string | null
          color: string
          is_all_day: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          title: string
          description?: string | null
          start_date: string
          end_date?: string | null
          color?: string
          is_all_day?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          title?: string
          description?: string | null
          start_date?: string
          end_date?: string | null
          color?: string
          is_all_day?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'events_family_id_fkey'
            columns: ['family_id']
            isOneToOne: false
            referencedRelation: 'families'
            referencedColumns: ['id']
          }
        ]
      }
      comments: {
        Row: {
          id: string
          entity_id: string
          entity_type: 'task' | 'shopping_item' | 'event'
          text: string
          user_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          entity_id: string
          entity_type: 'task' | 'shopping_item' | 'event'
          text: string
          user_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          entity_id?: string
          entity_type?: 'task' | 'shopping_item' | 'event'
          text?: string
          user_id?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'comments_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      budget_categories: {
        Row: {
          id: string
          family_id: string
          name: string
          color: string
          icon: string | null
          monthly_limit: number | null
          created_at: string
        }
        Insert: {
          id?: string
          family_id: string
          name: string
          color?: string
          icon?: string | null
          monthly_limit?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          name?: string
          color?: string
          icon?: string | null
          monthly_limit?: number | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'budget_categories_family_id_fkey'
            columns: ['family_id']
            isOneToOne: false
            referencedRelation: 'families'
            referencedColumns: ['id']
          }
        ]
      }
      push_subscriptions: {
        Row: {
          id: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          endpoint: string
          p256dh: string
          auth: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          endpoint?: string
          p256dh?: string
          auth?: string
          created_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          body: string | null
          url: string | null
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          body?: string | null
          url?: string | null
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          body?: string | null
          url?: string | null
          is_read?: boolean
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      my_family_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      my_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Удобные алиасы
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Family = Database['public']['Tables']['families']['Row']
export type ShoppingItem = Database['public']['Tables']['shopping_items']['Row']
export type ShoppingHistory = Database['public']['Tables']['shopping_history']['Row']
export type Task = Database['public']['Tables']['tasks']['Row']
export type Event = Database['public']['Tables']['events']['Row']
export type Comment = Database['public']['Tables']['comments']['Row']
export type BudgetCategory = Database['public']['Tables']['budget_categories']['Row']

export type TaskStatus = Task['status']
export type TaskPriority = Task['priority']
export type UserRole = Profile['role']
