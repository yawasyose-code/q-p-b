import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import {
  mapQuestionRow,
  QuestionResponseDto,
  VoteChoice,
} from '../questions/dto/question-response.dto';
import { QuestionsService } from '../questions/questions.service';

export type VoteHistoryRow = QuestionResponseDto & {
  question_id: string;
  created_at: string;
};

@Injectable()
export class VotesService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly questionsService: QuestionsService,
  ) {}

  private get db() {
    return this.supabase.db;
  }

  async vote(
    userId: string,
    questionId: string,
    choice: VoteChoice,
  ): Promise<QuestionResponseDto> {
    await this.questionsService.findActiveRow(questionId);

    const { data: inserted, error: insertError } = await this.db
      .from('votes')
      .upsert(
        { user_id: userId, question_id: questionId, choice },
        { onConflict: 'user_id,question_id', ignoreDuplicates: true },
      )
      .select('id');

    if (insertError) {
      throw new InternalServerErrorException(
        `Error al registrar el voto: ${insertError.message}`,
      );
    }

    if (!inserted.length) {
      throw new ConflictException('Ya respondiste esta pregunta');
    }

    const { error: updateError } = await this.db.rpc(
      'increment_question_votes',
      {
        qid: questionId,
        choice,
      },
    );

    if (updateError) {
      throw new InternalServerErrorException(
        `Error al actualizar resultados: ${updateError.message}`,
      );
    }

    return this.questionsService.findById(questionId, userId);
  }

  async history(userId: string): Promise<VoteHistoryRow[]> {
    const { data, error } = await this.db
      .from('votes')
      .select('choice, question_id, created_at, questions!inner(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) {
      throw new InternalServerErrorException(
        `Error al obtener el historial: ${error.message}`,
      );
    }

    if (!data.length) {
      return [];
    }

    return data.map((row) => ({
      ...mapQuestionRow(row.questions, row.choice as VoteChoice),
      question_id: row.question_id,
      created_at: row.created_at,
    }));
  }
}
