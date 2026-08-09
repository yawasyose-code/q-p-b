export interface QuestionRow {
  id: string;
  option_a: string;
  option_b: string;
  image_url_a: string | null;
  image_url_b: string | null;
  votes_a: number;
  votes_b: number;
  total_votes: number;
  is_active: boolean;
  created_at: string;
}

export type VoteChoice = 'A' | 'B';

export interface QuestionResponseDto {
  id: string;
  option_a: string;
  option_b: string;
  image_url_a: string | null;
  image_url_b: string | null;
  votes_a: number;
  votes_b: number;
  total_votes: number;
  percentage_a: number;
  percentage_b: number;
  user_choice: VoteChoice | null;
}

export function mapQuestionRow(
  row: QuestionRow,
  userChoice: VoteChoice | null = null,
): QuestionResponseDto {
  const total = row.total_votes;
  return {
    id: row.id,
    option_a: row.option_a,
    option_b: row.option_b,
    image_url_a: row.image_url_a ?? null,
    image_url_b: row.image_url_b ?? null,
    votes_a: row.votes_a,
    votes_b: row.votes_b,
    total_votes: total,
    user_choice: userChoice,
    percentage_a: total ? Math.round((row.votes_a * 100) / total) : 0,
    percentage_b: total ? Math.round((row.votes_b * 100) / total) : 0,
  };
}
