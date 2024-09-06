import { Injectable } from '@nestjs/common';
import { Prisma, Task } from '@prisma/client';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class TaskService {
  private tasks: Task[] = []; //Déclare et initialise la propriété 'tasks'

  constructor(private readonly prismaService: PrismaService) {} // Injecte le service PrismaService

  async create(data: Prisma.TaskCreateInput): Promise<Task> {
    const task = await this.prismaService.task.create({
      data,
    });
    return task;
  }

  async recordTask(task: Task): Promise<void> {
    this.tasks.push(task);
  }

  async findOne(id: number): Promise<Task> {
    const task = await this.prismaService.task.findUnique({
      where: {
        id,
      },
    });
    return task;
  }

  async findAll(): Promise<Task[]> {
    return this.prismaService.task.findMany();
  }

  async update(id: number, data: Prisma.TaskUpdateInput): Promise<Task> {
    const task = await this.prismaService.task.update({
      where: { id },
      data,
    });
    return task;
  }

  async remove(id: number): Promise<Task> {
    const task = await this.prismaService.task.delete({
      where: { id },
    });
    return task;
  }

  async findTaskByEventId(eventId: number): Promise<Task[]> {
    return this.prismaService.task.findMany({
      where: {
        event_id: eventId,
      },
    });
  }

  //?une méthode asynchrone appelée findTaskByUserId. Cette méthode prend un paramètre userId de type number et renvoie une promesse qui se résout en un tableau de tâches (Task[]). Cette méthode doit utiliser le service PrismaService pour rechercher toutes les tâches associées à un utilisateur spécifique. Pour ce faire, utilisez la méthode findMany() du service PrismaService pour rechercher toutes les tâches qui ont un user_id égal à userId.
  async findTaskByUserId(userId: number): Promise<Task[]> {
    return this.prismaService.task.findMany({
      where: {
        users: {
          some: {
            id: userId,
          },
        },
      },
    });
  }

  //?une méthode asynchrone appelée findTaskByTaskId. Cette méthode prend un paramètre taskId de type number et renvoie une promesse qui se résout en un objet de tâche (Task). Cette méthode doit utiliser le service PrismaService pour rechercher une tâche spécifique en fonction de son identifiant. Pour ce faire, utilisez la méthode findUnique() du service PrismaService pour rechercher une tâche qui a un id égal à taskId.
  async findTaskByTaskId(taskId: number): Promise<Task> {
    return this.prismaService.task.findUnique({
      where: {
        id: taskId,
      },
    });
  }

  //?une méthode asynchrone appelée assignUserToTask. Cette méthode prend deux paramètres : taskId de type number et userId de type number. Cette méthode renvoie une promesse qui se résout en un objet de tâche (Task). Cette méthode doit utiliser le service PrismaService pour associer un utilisateur à une tâche spécifique. Pour ce faire, utilisez la méthode update() du service PrismaService pour mettre à jour une tâche spécifique en fonction de son identifiant. Vous devez mettre à jour le tableau des utilisateurs associés à la tâche en ajoutant l'utilisateur avec l'identifiant userId.
  async assignUserToTask(taskId: number, userId: number): Promise<Task> {
    return this.prismaService.task.update({
      where: {
        id: taskId,
      },
      data: {
        users: {
          connect: {
            id: userId,
          },
        },
      },
    });
  }

  //?une méthode asynchrone appelée unassignUserFromTask. Cette méthode prend deux paramètres : taskId de type number et userId de type number. Cette méthode renvoie une promesse qui se résout en un objet de tâche (Task). Cette méthode doit utiliser le service PrismaService pour dissocier un utilisateur d'une tâche spécifique. Pour ce faire, utilisez la méthode update() du service PrismaService pour mettre à jour une tâche spécifique en fonction de son identifiant. Vous devez mettre à jour le tableau des utilisateurs associés à la tâche en supprimant l'utilisateur avec l'identifiant userId.
  async unassignUserFromTask(taskId: number, userId: number): Promise<Task> {
    return this.prismaService.task.update({
      where: {
        id: taskId,
      },
      data: {
        users: {
          disconnect: {
            id: userId,
          },
        },
      },
    });
  }

  //?une méthode asynchrone appelée findTaskByEventIdAndUserId. Cette méthode prend deux paramètres : eventId de type number et userId de type number. Cette méthode renvoie une promesse qui se résout en un tableau de tâches (Task[]). Cette méthode doit utiliser le service PrismaService pour rechercher toutes les tâches associées à un événement spécifique et à un utilisateur spécifique. Pour ce faire, utilisez la méthode findMany() du service PrismaService pour rechercher toutes les tâches qui ont un event_id égal à eventId et un user_id égal à userId.
  async findTaskByEventIdAndUserId(
    eventId: number,
    userId: number,
  ): Promise<Task[]> {
    return this.prismaService.task.findMany({
      where: {
        event_id: eventId,
        users: {
          some: {
            id: userId,
          },
        },
      },
    });
  }

  //?une méthode asynchrone appelée findTaskByEventIdAndTaskId. Cette méthode prend deux paramètres : eventId de type number et taskId de type number. Cette méthode renvoie une promesse qui se résout en un objet de tâche (Task). Cette méthode doit utiliser le service PrismaService pour rechercher une tâche spécifique en fonction de son identifiant et de l'identifiant de l'événement. Pour ce faire, utilisez la méthode findUnique() du service PrismaService pour rechercher une tâche qui a un id égal à taskId et un event_id égal à eventId.
  async findTaskByEventIdAndTaskId(
    eventId: number,
    taskId: number,
  ): Promise<Task> {
    return this.prismaService.task.findUnique({
      where: {
        id: taskId,
        event_id: eventId,
      },
    });
  }

  //?une méthode asynchrone appelée findTaskByEventIdAndUserIdAndTaskId. Cette méthode prend trois paramètres : eventId de type number, userId de type number et taskId de type number. Cette méthode renvoie une promesse qui se résout en un objet de tâche (Task). Cette méthode doit utiliser le service PrismaService pour rechercher une tâche spécifique en fonction de son identifiant, de l'identifiant de l'événement et de l'identifiant de l'utilisateur. Pour ce faire, utilisez la méthode findUnique() du service PrismaService pour rechercher une tâche qui a un id égal à taskId, un event_id égal à eventId et un user_id égal à userId.
  async findTaskByEventIdAndUserIdAndTaskId(
    eventId: number,
    userId: number,
    taskId: number,
  ): Promise<Task> {
    return this.prismaService.task.findUnique({
      where: {
        id: taskId,
        event_id: eventId,
        users: {
          some: {
            id: userId,
          },
        },
      },
    });
  }
}

export enum EnumTask {
  CLEANING = 'Nettoyage',
  SECURITY = 'Sécurité',
  TICKETING = 'Billetterie',
  RESTAURANT = 'Restaurant',
  BAR = 'Bar',
  INSTALLATION = "Hôte.sse d'accueil",
}
