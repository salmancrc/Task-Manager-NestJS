import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { RedisModule } from '../redis/redis.module';
import { RemindersModule } from '../reminders/reminders.module';

@Module({
  imports: [PrismaModule, AuthModule, RedisModule, RemindersModule],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
