import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from 'src/prisma/prisma.service';
import { REMINDER_WINDOW_MS } from './reminder.policy';
import { RemindersService } from './reminders.service';

@Injectable()
export class ReminderSchedulerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reminders: RemindersService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async syncDueTaskReminders(): Promise<void> {
    const dueTasks = await this.prisma.task.findMany({
      where: {
        completed: false,
        deletedAt: null,
        dueDate: { lte: new Date(Date.now() + REMINDER_WINDOW_MS) },
      },
      select: {
        id: true,
        userId: true,
        completed: true,
        deletedAt: true,
        dueDate: true,
      },
    });

    for (const task of dueTasks) {
      await this.reminders.syncTaskReminder(task);
    }
  }
}
