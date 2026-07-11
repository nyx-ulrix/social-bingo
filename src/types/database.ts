export type Player = {
  id: string
  display_name: string
  suballiance_number: string
  created_at: string
}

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
  player_id: string
  storage_path: string
  captured_at: string
}

export type PlayerScore = {
  player_id: string
  display_name: string
  suballiance_number: string
  joined_at: string
  tiles_completed: number
  last_submission_at: string | null
}

export type GallerySubmission = Submission & {
  players: Pick<Player, 'display_name' | 'suballiance_number'> | null
  bingo_tiles: Pick<BingoTile, 'position' | 'prompt_text'> | null
}

export type Database = {
  public: {
    Tables: {
      players: {
        Row: Player
        Insert: {
          id?: string
          display_name: string
          suballiance_number: string
          created_at?: string
        }
        Update: {
          id?: string
          display_name?: string
          suballiance_number?: string
          created_at?: string
        }
        Relationships: []
      }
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
          player_id: string
          storage_path: string
          captured_at?: string
        }
        Update: {
          id?: string
          tile_id?: string
          player_id?: string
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
          {
            foreignKeyName: 'submissions_player_id_fkey'
            columns: ['player_id']
            isOneToOne: false
            referencedRelation: 'players'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      player_scores: {
        Row: PlayerScore
        Relationships: []
      }
    }
    Functions: {
      admin_reset_event: {
        Args: { confirmation_code: string }
        Returns: {
          deleted_players: number
          deleted_submissions: number
          deleted_storage: number
        }
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
