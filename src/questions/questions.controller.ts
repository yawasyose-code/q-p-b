import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { UserId } from '../common/decorators/user-id.decorator';
import { QuestionResponseDto } from './dto/question-response.dto';
import { QuestionsService } from './questions.service';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get('random')
  getRandom(@UserId() userId: string): Promise<QuestionResponseDto> {
    return this.questionsService.findRandom(userId);
  }

  @Get(':id')
  getById(
    @Param('id', ParseUUIDPipe) id: string,
    @UserId() userId: string,
  ): Promise<QuestionResponseDto> {
    return this.questionsService.findById(id, userId);
  }
}
