import { Controller, Get } from '@nestjs/common';
import { UserId } from '../common/decorators/user-id.decorator';
import { VoteHistoryRow, VotesService } from '../votes/votes.service';

@Controller('users')
export class UsersController {
  constructor(private readonly votesService: VotesService) {}

  @Get('me/history')
  getMyHistory(@UserId() userId: string): Promise<VoteHistoryRow[]> {
    return this.votesService.history(userId);
  }
}
