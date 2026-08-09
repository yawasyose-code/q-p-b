import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import {
  mapQuestionRow,
  QuestionResponseDto,
  QuestionRow,
} from './dto/question-response.dto';

@Injectable()
export class QuestionsService {
  constructor(private readonly supabase: SupabaseService) {}

  private get db() {
    return this.supabase.db;
  }

  async findRandom(userId: string): Promise<QuestionResponseDto> {
    const { data: voted } = await this.db
      .from('votes')
      .select('question_id')
      .eq('user_id', userId);

    const votedIds = (voted ?? []).map((row) => row.question_id);

    let query = this.db.from('questions').select('id').eq('is_active', true);
    if (votedIds.length) {
      query = query.not('id', 'in', `(${votedIds.join(',')})`);
    }

    const { data: candidates, error } = await query;

    if (error) {
      throw new Error(`Error al obtener preguntas: ${error.message}`);
    }

    if (!candidates.length) {
      throw new NotFoundException('No quedan preguntas por responder');
    }

    const randomId =
      candidates[Math.floor(Math.random() * candidates.length)].id;
    return this.findById(randomId, userId);
  }

  async findById(id: string, userId?: string): Promise<QuestionResponseDto> {
    const { data: row, error } = await this.db
      .from('questions')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(`Error al obtener la pregunta: ${error.message}`);
    }

    if (!row) {
      throw new NotFoundException('Pregunta no encontrada');
    }

    const userChoice = userId ? await this.getUserChoice(id, userId) : null;
    return mapQuestionRow(row, userChoice);
  }

  async findActiveRow(id: string): Promise<QuestionRow> {
    const { data: row, error } = await this.db
      .from('questions')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      throw new Error(`Error al validar la pregunta: ${error.message}`);
    }

    if (!row) {
      throw new NotFoundException('Pregunta no encontrada o inactiva');
    }

    return row;
  }

  private async getUserChoice(
    questionId: string,
    userId: string,
  ): Promise<'A' | 'B' | null> {
    const { data } = await this.db
      .from('votes')
      .select('choice')
      .eq('question_id', questionId)
      .eq('user_id', userId)
      .maybeSingle();

    return (data?.choice as 'A' | 'B') ?? null;
  }
}
