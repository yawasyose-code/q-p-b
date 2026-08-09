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
      questions: {
        Row: {
          created_at: string;
          id: string;
          image_url_a: string | null;
          image_url_b: string | null;
          is_active: boolean;
          option_a: string;
          option_b: string;
          total_votes: number;
          votes_a: number;
          votes_b: number;
        };
        Insert: {
          created_at?: string;
          id?: string;
          image_url_a?: string | null;
          image_url_b?: string | null;
          is_active?: boolean;
          option_a: string;
          option_b: string;
          total_votes?: number;
          votes_a?: number;
          votes_b?: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          image_url_a?: string | null;
          image_url_b?: string | null;
          is_active?: boolean;
          option_a?: string;
          option_b?: string;
          total_votes?: number;
          votes_a?: number;
          votes_b?: number;
        };
        Relationships: [];
      };
      votes: {
        Row: {
          choice: string;
          created_at: string;
          id: string;
          question_id: string;
          user_id: string;
        };
        Insert: {
          choice: string;
          created_at?: string;
          id?: string;
          question_id: string;
          user_id: string;
        };
        Update: {
          choice?: string;
          created_at?: string;
          id?: string;
          question_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'votes_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: false;
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      increment_question_votes: {
        Args: { choice: string; qid: string };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
