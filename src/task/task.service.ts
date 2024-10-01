import { Injectable } from '@nestjs/common';
import {
  Prisma,
  Task,
  Event,
  EnumTask,
  EnumSkill,
  Association,
} from '@prisma/client';
import { PrismaService } from 'prisma/prisma.service';
@Injectable()
export class TaskService {
  private tasks: Task[] = []; //Déclare et initialise la propriété 'tasks'
  constructor(private readonly prisma: PrismaService) {} // Injecte le service PrismaService pour interagir avec la base de données

  async createTask(data: Prisma.TaskCreateInput): Promise<Task> {
    const task = await this.prisma.task.create({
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
    return this.prisma.task.findUnique({
      where: taskWhereUniqueInput,
      select,
    });
  }
  async updateTask(
    taskId: number,
    data: Prisma.TaskUpdateInput,
  ): Promise<Task> {
    return this.prisma.task.update({
      where: { id: taskId }, // Met à jour la tâche correspondant à l'ID
      data: data, // Champs de mise à jour
      include: {
        Event: true, // Inclure l'événement dans la réponse si nécessaire
      },
    });
  }
  async deleteTask(id: number): Promise<Task> {
    const task = await this.prisma.task.delete({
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
    return this.prisma.task.findMany({
      where: {
        event_id,
      },
      ...params,
    });
  }

  async findTaskById(task_id: number): Promise<Task | null> {
    return this.prisma.task.findUnique({
      where: { id: task_id },
    });
  }

  async findEvent(
    eventWhereUniqueInput: Prisma.EventWhereUniqueInput,
  ): Promise<Event | null> {
    return this.prisma.event.findUnique({
      where: eventWhereUniqueInput,
    });
  }

  async findEventIncludeAssociationAndUserId(
    eventWhereUniqueInput: Prisma.EventWhereUniqueInput,
  ) {
    return await this.prisma.event.findUnique({
      where: eventWhereUniqueInput,
      include: {
        Association: {
          select: {
            id: true,
            users: {
              select: {
                user_id: true,
              },
            },
          },
        },
      },
    });
  }

  async findEventByAssociationId(
    association_id: number,
    params?: {
      skip?: number; //?skip param qui servira à paginer les résultats en sautant un certain nombre de résultats
      take?: number; //?take param qui servira à limiter le nombre de résultats renvoyés
      orderBy?: Prisma.EventOrderByWithRelationInput; //?orderBy param qui servira à trier les résultats en fonction de certaines colonnes
    },
  ): Promise<Event[]> {
    return this.prisma.event.findMany({
      where: {
        association_id, // Recherche les événements associés à l'ID de l'association
      },
      ...params, // Paramètres de pagination
    });
  }

  async findAssociation(
    associationWhereUniqueInput: Prisma.AssociationWhereUniqueInput,
  ): Promise<Association | null> {
    return this.prisma.association.findUnique({
      where: associationWhereUniqueInput,
    });
  }

  async findAssociationWithUsers(
    associationWhereUniqueInput: Prisma.AssociationWhereUniqueInput,
    select?: Prisma.AssociationSelect,
  ): Promise<Association | null> {
    return this.prisma.association.findUnique({
      where: associationWhereUniqueInput,
      select: {
        ...select, // Inclure les champs sélectionnés dans la réponse
        users: {
          // Inclure les utilisateurs de l'association dans la réponse
          select: {
            user_id: true, // Inclure l'ID de l'utilisateur dans la réponse
          },
        },
      },
    });
  }
}
