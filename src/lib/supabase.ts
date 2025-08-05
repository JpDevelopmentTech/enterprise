import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos para la base de datos
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          updated_at: string | null
          username: string | null
          full_name: string | null
          avatar_url: string | null
          website: string | null
        }
        Insert: {
          id: string
          updated_at?: string | null
          username?: string | null
          full_name?: string | null
          avatar_url?: string | null
          website?: string | null
        }
        Update: {
          id?: string
          updated_at?: string | null
          username?: string | null
          full_name?: string | null
          avatar_url?: string | null
          website?: string | null
        }
      }
      projects: {
        Row: {
          id: string
          created_at: string
          updated_at: string | null
          name: string
          description: string | null
          status: 'active' | 'completed' | 'on_hold' | 'cancelled'
          user_id: string
          client_id: string | null
          start_date: string | null
          end_date: string | null
          budget: number | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string | null
          name: string
          description?: string | null
          status?: 'active' | 'completed' | 'on_hold' | 'cancelled'
          user_id: string
          client_id?: string | null
          start_date?: string | null
          end_date?: string | null
          budget?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string | null
          name?: string
          description?: string | null
          status?: 'active' | 'completed' | 'on_hold' | 'cancelled'
          user_id?: string
          client_id?: string | null
          start_date?: string | null
          end_date?: string | null
          budget?: number | null
        }
      }
      clients: {
        Row: {
          id: string
          created_at: string
          updated_at: string | null
          name: string
          email: string | null
          phone: string | null
          company: string | null
          address: string | null
          user_id: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string | null
          name: string
          email?: string | null
          phone?: string | null
          company?: string | null
          address?: string | null
          user_id: string
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string | null
          name?: string
          email?: string | null
          phone?: string | null
          company?: string | null
          address?: string | null
          user_id?: string
        }
      }
      tasks: {
        Row: {
          id: string
          created_at: string
          updated_at: string | null
          title: string
          description: string | null
          status: 'todo' | 'in_progress' | 'completed'
          priority: 'low' | 'medium' | 'high'
          due_date: string | null
          user_id: string
          project_id: string | null
          assigned_to: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string | null
          title: string
          description?: string | null
          status?: 'todo' | 'in_progress' | 'completed'
          priority?: 'low' | 'medium' | 'high'
          due_date?: string | null
          user_id: string
          project_id?: string | null
          assigned_to?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string | null
          title?: string
          description?: string | null
          status?: 'todo' | 'in_progress' | 'completed'
          priority?: 'low' | 'medium' | 'high'
          due_date?: string | null
          user_id?: string
          project_id?: string | null
          assigned_to?: string | null
        }
      }
      finances: {
        Row: {
          id: string
          created_at: string
          updated_at: string | null
          type: 'income' | 'expense'
          amount: number
          description: string
          category: string | null
          date: string
          user_id: string
          project_id: string | null
          client_id: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string | null
          type: 'income' | 'expense'
          amount: number
          description: string
          category?: string | null
          date: string
          user_id: string
          project_id?: string | null
          client_id?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string | null
          type?: 'income' | 'expense'
          amount?: number
          description?: string
          category?: string | null
          date?: string
          user_id?: string
          project_id?: string | null
          client_id?: string | null
        }
      }
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Inserts<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type Updates<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']