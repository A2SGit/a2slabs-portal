export type UserRole = 'Admin' | 'Sales';

export interface Profile {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  created_at: string;
}

export type LeadStatus = 'New' | 'Contacted' | 'Rejected' | 'Converted' | 'Ongoing' | 'Completed';

export interface Lead {
  id: string;
  name: string;
  contact: string;
  status: LeadStatus;
  budget: number | null;
  category: string | null;
  location: string | null;
  notes: string | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string | null
          email: string | null
          password: string | null
          role: UserRole
          created_at: string
        }
        Insert: {
          id: string
          username?: string | null
          email?: string | null
          password?: string | null
          role?: UserRole
          created_at?: string
        }
        Update: {
          id?: string
          username?: string | null
          email?: string | null
          password?: string | null
          role?: UserRole
          created_at?: string
        }
      }
      leads: {
        Row: {
          id: string
          name: string
          contact: string
          status: LeadStatus
          budget: number | null
          category: string | null
          location: string | null
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          contact: string
          status?: LeadStatus
          budget?: number | null
          category?: string | null
          location?: string | null
          notes?: string | null
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          contact?: string
          status?: LeadStatus
          budget?: number | null
          category?: string | null
          location?: string | null
          notes?: string | null
          created_by?: string | null
          created_at?: string
        }
      }
    }
  }
}

export type ContactStatus = 'not_contacted' | 'contacted' | 'follow_up' | 'rejected' | 'converted'

export interface RawUpload {
  id: string
  business_name: string | null
  phone_number: string | null
  email: string | null
  address: string | null
  category: string | null
  upload_category: string | null
  rating: string | null
  review_count: string | null
  review_snippet: string | null
  google_maps_url: string | null
  website: string | null
  is_processed: boolean
  contact_status: ContactStatus
  follow_up_date: string | null
  created_at: string
}
