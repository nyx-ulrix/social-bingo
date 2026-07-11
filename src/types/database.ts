export type BingoTile = {
  id: string
  position: number
  prompt_text: string
  is_active: boolean
  created_at: string
}

export type Submission = {
  id: string
  tile_id: string
  storage_path: string
  captured_at: string
}

export type Database = {
  public: {
    Tables: {
      bingo_tiles: {
        Row: BingoTile
        Insert: {
          id?: string
          position: number
          prompt_text: string
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          position?: number
          prompt_text?: string
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      submissions: {
        Row: Submission
        Insert: {
          id?: string
          tile_id: string
          storage_path: string
          captured_at?: string
        }
        Update: {
          id?: string
          tile_id?: string
          storage_path?: string
          captured_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'submissions_tile_id_fkey'
            columns: ['tile_id']
            isOneToOne: false
            referencedRelation: 'bingo_tiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
