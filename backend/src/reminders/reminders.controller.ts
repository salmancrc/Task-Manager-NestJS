import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { Reminder } from '@prisma/client';
import { AuthGuard } from 'src/auth/auth.guard';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import type { JwtPayload } from 'src/auth/interfaces/jwt.payload.interface';
import { RemindersService } from './reminders.service';

@UseGuards(AuthGuard)
@Controller('reminders')
export class RemindersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Get()
  findUnread(@GetUser() user: JwtPayload): Promise<Reminder[]> {
    return this.remindersService.findUnread(user.sub);
  }

  @Patch(':id/read')
  markRead(
    @GetUser() user: JwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Reminder> {
    return this.remindersService.markRead(user.sub, id);
  }

  @Patch('read-all')
  markAllRead(@GetUser() user: JwtPayload): Promise<{ count: number }> {
    return this.remindersService.markAllRead(user.sub);
  }
}
