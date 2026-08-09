import { Module } from '@nestjs/common';
import { VotesModule } from '../votes/votes.module';
import { UsersController } from './users.controller';

@Module({
  imports: [VotesModule],
  controllers: [UsersController],
})
export class UsersModule {}
