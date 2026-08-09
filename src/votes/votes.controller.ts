import { Body, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserId } from '../common/decorators/user-id.decorator';
import { QuestionResponseDto } from '../questions/dto/question-response.dto';
import { CreateVoteDto } from './dto/create-vote.dto';
import { VotesService } from './votes.service';

@Controller('questions')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Post(':id/vote')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  vote(
    @Param('id', ParseUUIDPipe) id: string,
    @UserId() userId: string,
    @Body() dto: CreateVoteDto,
  ): Promise<QuestionResponseDto> {
    return this.votesService.vote(userId, id, dto.choice);
  }
}
