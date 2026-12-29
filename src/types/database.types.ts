export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  broadsheet: {
    Tables: {
      kept: {
        Row: {
          user_id: string;
          story_id: string;
          kept_at: string;
        };
        Insert: {
          user_id?: string;
          story_id: string;
          kept_at?: string;
        };
        Update: {
          user_id?: string;
          story_id?: string;
          kept_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'kept_story_id_fkey';
            columns: ['story_id'];
            isOneToOne: false;
            referencedRelation: 'stories';
            referencedColumns: ['id'];
          },
        ];
      };
      letters: {
        Row: {
          id: string;
          story_id: string;
          user_id: string | null;
          name: string;
          name_ar: string | null;
          body: string;
          body_ar: string | null;
          sent_at: string;
        };
        Insert: {
          id?: string;
          story_id: string;
          user_id?: string | null;
          name: string;
          name_ar?: string | null;
          body: string;
          body_ar?: string | null;
          sent_at?: string;
        };
        Update: {
          id?: string;
          story_id?: string;
          user_id?: string | null;
          name?: string;
          name_ar?: string | null;
          body?: string;
          body_ar?: string | null;
          sent_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'letters_story_id_fkey';
            columns: ['story_id'];
            isOneToOne: false;
            referencedRelation: 'stories';
            referencedColumns: ['id'];
          },
        ];
      };
      stories: {
        Row: {
          id: string;
          slug: string;
          owner_id: string | null;
          art: 'chair' | 'key' | 'spoon' | 'umbrella' | 'lamp' | 'kettle' | 'stairs' | 'door';
          section: 'home' | 'table' | 'street';
          title: string;
          title_ar: string | null;
          byline: string;
          byline_ar: string | null;
          standfirst: string;
          standfirst_ar: string | null;
          body: string;
          body_ar: string | null;
          status: 'draft' | 'published';
          published_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug?: string;
          owner_id?: string | null;
          art: 'chair' | 'key' | 'spoon' | 'umbrella' | 'lamp' | 'kettle' | 'stairs' | 'door';
          section: 'home' | 'table' | 'street';
          title?: string;
          title_ar?: string | null;
          byline?: string;
          byline_ar?: string | null;
          standfirst?: string;
          standfirst_ar?: string | null;
          body?: string;
          body_ar?: string | null;
          status?: 'draft' | 'published';
          published_at?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          owner_id?: string | null;
          art?: 'chair' | 'key' | 'spoon' | 'umbrella' | 'lamp' | 'kettle' | 'stairs' | 'door';
          section?: 'home' | 'table' | 'street';
          title?: string;
          title_ar?: string | null;
          byline?: string;
          byline_ar?: string | null;
          standfirst?: string;
          standfirst_ar?: string | null;
          body?: string;
          body_ar?: string | null;
          status?: 'draft' | 'published';
          published_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      fill_demo: {
        Args: { language: string };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
