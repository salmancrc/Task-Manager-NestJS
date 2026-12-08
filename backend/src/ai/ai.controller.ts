import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard } from 'src/auth/auth.guard';
import { TaskBreakdownDto } from './dto/task-breakdown.dto';
import { AiService } from './ai.service';

@UseGuards(AuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('task-breakdown')
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  async generateTaskBreakdown(
    @Body() dto: TaskBreakdownDto,
  ): Promise<{ tasks: string[] }> {
    return { tasks: await this.aiService.generateTaskBreakdown(dto.goal) };
  }
}
