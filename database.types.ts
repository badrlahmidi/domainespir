export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          name: string;
        };
        Insert: {
          name: string;
        };
        Update: {
          name?: string;
        };
      };
      clients: {
        Row: {
          city: string;
          contact_person: string | null;
          creation_date: string;
          email: string;
          id: number;
          name: string;
          notes: string | null;
          phone: string;
          type: string;
        };
        Insert: {
          city: string;
          contact_person?: string | null;
          creation_date?: string;
          email: string;
          id?: number;
          name: string;
          notes?: string | null;
          phone: string;
          type: string;
        };
        Update: {
          city?: string;
          contact_person?: string | null;
          creation_date?: string;
          email?: string;
          id?: number;
          name?: string;
          notes?: string | null;
          phone?: string;
          type?: string;
        };
      };
      credit_notes: {
        Row: {
          client_id: number;
          date: string;
          id: string;
          order_id: string;
          reason: string;
          status: string;
          subtotal: number;
          tax_total: number;
          total: number;
        };
        Insert: {
          client_id: number;
          date: string;
          id: string;
          order_id: string;
          reason: string;
          status: string;
          subtotal: number;
          tax_total: number;
          total: number;
        };
        Update: {
          client_id?: number;
          date?: string;
          id?: string;
          order_id?: string;
          reason?: string;
          status?: string;
          subtotal?: number;
          tax_total?: number;
          total?: number;
        };
      };
      delivery_notes: {
        Row: {
          client_id: number;
          date: string;
          id: string;
          invoice_id: string | null;
          order_id: string;
          status: string;
          subtotal: number;
          tax_total: number;
          total: number;
        };
        Insert: {
          client_id: number;
          date: string;
          id: string;
          invoice_id?: string | null;
          order_id: string;
          status: string;
          subtotal: number;
          tax_total: number;
          total: number;
        };
        Update: {
          client_id?: number;
          date?: string;
          id?: string;
          invoice_id?: string | null;
          order_id?: string;
          status?: string;
          subtotal?: number;
          tax_total?: number;
          total?: number;
        };
      };
      follow_ups: {
        Row: {
          client_id: number;
          client_name: string;
          id: string;
          last_order_date: string;
          last_order_id: string;
          last_order_quantity: number;
          product_id: number;
          product_name: string;
          reminder_date: string;
          salesperson: string;
          status: string;
        };
        Insert: {
          client_id: number;
          client_name: string;
          id: string;
          last_order_date: string;
          last_order_id: string;
          last_order_quantity: number;
          product_id: number;
          product_name: string;
          reminder_date: string;
          salesperson: string;
          status: string;
        };
        Update: {
          client_id?: number;
          client_name?: string;
          id?: string;
          last_order_date?: string;
          last_order_id?: string;
          last_order_quantity?: number;
          product_id?: number;
          product_name?: string;
          reminder_date?: string;
          salesperson?: string;
          status?: string;
        };
      };
      invoice_orders: {
        Row: {
          invoice_id: string;
          order_id: string;
        };
        Insert: {
          invoice_id: string;
          order_id: string;
        };
        Update: {
          invoice_id?: string;
          order_id?: string;
        };
      };
      invoices: {
        Row: {
          client_id: number;
          date: string;
          due_date: string;
          id: string;
          payments: Json;
          status: string;
          subtotal: number;
          tax_total: number;
          total: number;
        };
        Insert: {
          client_id: number;
          date: string;
          due_date: string;
          id: string;
          payments?: Json;
          status: string;
          subtotal: number;
          tax_total: number;
          total: number;
        };
        Update: {
          client_id?: number;
          date?: string;
          due_date?: string;
          id?: string;
          payments?: Json;
          status?: string;
          subtotal?: number;
          tax_total?: number;
          total?: number;
        };
      };
      order_items: {
        Row: {
          discount: number;
          order_id: string;
          price_at_order: number;
          product_id: number;
          quantity: number;
          tax_name_at_order: string;
          tax_rate_at_order: number;
        };
        Insert: {
          discount: number;
          order_id: string;
          price_at_order: number;
          product_id: number;
          quantity: number;
          tax_name_at_order: string;
          tax_rate_at_order: number;
        };
        Update: {
          discount?: number;
          order_id?: string;
          price_at_order?: number;
          product_id?: number;
          quantity?: number;
          tax_name_at_order?: string;
          tax_rate_at_order?: number;
        };
      };
      orders: {
        Row: {
          client_id: number;
          credit_note_id: string | null;
          date: string;
          delivery_note_id: string | null;
          id: string;
          invoice_id: string | null;
          order_note: Json | null;
          salesperson: string;
          status: string;
          subtotal: number;
          tax_total: number;
          total: number;
        };
        Insert: {
          client_id: number;
          credit_note_id?: string | null;
          date: string;
          delivery_note_id?: string | null;
          id: string;
          invoice_id?: string | null;
          order_note?: Json | null;
          salesperson: string;
          status: string;
          subtotal: number;
          tax_total: number;
          total: number;
        };
        Update: {
          client_id?: number;
          credit_note_id?: string | null;
          date?: string;
          delivery_note_id?: string | null;
          id?: string;
          invoice_id?: string | null;
          order_note?: Json | null;
          salesperson?: string;
          status?: string;
          subtotal?: number;
          tax_total?: number;
          total?: number;
        };
      };
      products: {
        Row: {
          category: string;
          estimated_daily_consumption: number | null;
          id: number;
          image_url: string;
          name: string;
          price: number;
          reserved_stock: number;
          stock: number;
          stock_threshold: number | null;
          tax_rate_id: number | null;
        };
        Insert: {
          category: string;
          estimated_daily_consumption?: number | null;
          id?: number;
          image_url: string;
          name: string;
          price: number;
          reserved_stock: number;
          stock: number;
          stock_threshold?: number | null;
          tax_rate_id?: number | null;
        };
        Update: {
          category?: string;
          estimated_daily_consumption?: number | null;
          id?: number;
          image_url?: string;
          name?: string;
          price?: number;
          reserved_stock?: number;
          stock?: number;
          stock_threshold?: number | null;
          tax_rate_id?: number | null;
        };
      };
      profiles: {
        Row: {
          id: string;
          name: string;
          role: string;
        };
        Insert: {
          id: string;
          name: string;
          role: string;
        };
        Update: {
          id?: string;
          name?: string;
          role?: string;
        };
      };
      settings: {
        Row: {
          id: number;
          settings_data: Json;
        };
        Insert: {
          id: number;
          settings_data: Json;
        };
        Update: {
          id?: number;
          settings_data?: Json;
        };
      };
      stock_adjustments: {
        Row: {
          date: string;
          id: number;
          product_id: number;
          product_name: string;
          quantity: number;
          reason: string;
          type: string;
          user_name: string;
        };
        Insert: {
          date?: string;
          id?: number;
          product_id: number;
          product_name: string;
          quantity: number;
          reason: string;
          type: string;
          user_name: string;
        };
        Update: {
          date?: string;
          id?: number;
          product_id?: number;
          product_name?: string;
          quantity?: number;
          reason?: string;
          type?: string;
          user_name?: string;
        };
      };
      tax_rates: {
        Row: {
          id: number;
          is_default: boolean;
          name: string;
          rate: number;
        };
        Insert: {
          id?: number;
          is_default: boolean;
          name: string;
          rate: number;
        };
        Update: {
          id?: number;
          is_default?: boolean;
          name?: string;
          rate?: number;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
