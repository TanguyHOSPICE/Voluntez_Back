import { Injectable } from '@nestjs/common';
import { Prisma, Task, Event, EnumTask, EnumSkill } from '@prisma/client';
import { PrismaService } from 'prisma/prisma.service';
@Injectable()
export class TaskService {
  private tasks: Task[] = []; //Déclare et initialise la propriété 'tasks'
  constructor(private readonly prismaService: PrismaService) {} // Injecte le service PrismaService pour interagir avec la base de données

  async createTask(data: Prisma.TaskCreateInput): Promise<Task> {
    const task = await this.prismaService.task.create({
      data: {
        ...data,
      },
      include: {
        Event: true,
      },
    });
    return task;
  }

  async findTask(
    taskWhereUniqueInput: Prisma.TaskWhereUniqueInput,
    select?: Prisma.TaskSelect,
  ): Promise<Task | null> {
    return this.prismaService.task.findUnique({
      where: taskWhereUniqueInput,
      select,
    });
  }
  async updateTask(
    taskId: number,
    data: Prisma.TaskUpdateInput,
  ): Promise<Task> {
    return this.prismaService.task.update({
      where: { id: taskId }, // Met à jour la tâche correspondant à l'ID
      data: data, // Champs de mise à jour
      include: {
        Event: true, // Inclure l'événement dans la réponse si nécessaire
      },
    });
  }
  async deleteTask(id: number): Promise<Task> {
    const task = await this.prismaService.task.delete({
      where: { id },
    });
    return task;
  }
  async findTasksByEventId(
    event_id: number,
    params?: {
      skip?: number;
      take?: number;
      orderBy?: Prisma.TaskOrderByWithRelationInput;
    },
  ): Promise<Task[]> {
    return this.prismaService.task.findMany({
      where: {
        event_id,
      },
      ...params,
    });
  }

  async findEvent(
    eventWhereUniqueInput: Prisma.EventWhereUniqueInput,
    select?: Prisma.EventSelect,
  ): Promise<Event | null> {
    return this.prismaService.event.findUnique({
      where: eventWhereUniqueInput,
      select,
    });
  }

  async findTaskById(task_id: number): Promise<Task | null> {
    return this.prismaService.task.findUnique({
      where: { id: task_id },
    });
  }
}
