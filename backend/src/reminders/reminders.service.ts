import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Reminder } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { getReminderType, ReminderTask } from './reminder.policy';

@Injectable()
export class RemindersService {
  constructor(private readonly prisma: PrismaService) {}

  async findUnread(userId: number): Promise<Reminder[]> {
    return this.prisma.reminder.findMany({
      where: { userId, readAt: null },
      include: { task: true },
      orderBy: [{ dueAt: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async markRead(userId: number, reminderId: number): Promise<Reminder> {
    const reminder = await this.prisma.reminder.findFirst({
      where: { id: reminderId, userId },
    });

    if (!reminder) {
      throw new NotFoundException(`Reminder with ID ${reminderId} not found`);
    }

    return this.prisma.reminder.update({
      where: { id: reminder.id },
      data: { readAt: new Date() },
    });
  }

  async markAllRead(userId: number): Promise<Prisma.BatchPayload> {
    return this.prisma.reminder.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
  }

  async syncTaskReminder(
    task: ReminderTask & { id: number; userId: number },
  ): Promise<Reminder | null> {
    const type = getReminderType(task);

    if (!type || !task.dueDate) {
      await this.prisma.reminder.deleteMany({
        where: { taskId: task.id },
      });
      return null;
    }

    const existing = await this.prisma.reminder.findUnique({
      where: { taskId: task.id },
    });

    if (
      existing?.type === type &&
      existing.dueAt.getTime() === task.dueDate.getTime()
    ) {
      return existing;
    }

    return this.prisma.reminder.upsert({
      where: { taskId: task.id },
      create: {
        type,
        dueAt: task.dueDate,
        taskId: task.id,
        userId: task.userId,
      },
      update: {
        type,
        dueAt: task.dueDate,
        readAt: null,
      },
    });
  }
}
