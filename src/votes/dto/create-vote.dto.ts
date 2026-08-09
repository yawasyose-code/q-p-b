import { IsIn, IsString } from 'class-validator';
import type { VoteChoice } from '../../questions/dto/question-response.dto';

export class CreateVoteDto {
  @IsString()
  @IsIn(['A', 'B'], { message: 'choice debe ser "A" o "B"' })
  choice: VoteChoice;
}
