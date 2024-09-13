import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { PrismaService } from '../../prisma/prisma.service';
import { EnumSkill, EnumTask, Task } from '@prisma/client';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CustomException } from 'src/exceptions/custom_exception.exception';
// import { AssociationService } from 'src/association/association.service';
@Controller(':association_id/')
export class TaskController {
  constructor(
    private readonly taskService: TaskService,
    private readonly prismaService: PrismaService,
    // private readonly associationService: AssociationService,
  ) {} // Injecte le service TaskService

  //Condition de vérification si l'identifiant de l'association n'est pas dans la base de données
  /* const existingAsso = await this.associationService.findOne({
    id: Number(association_id),
  });
  if (!existingAsso) {
    throw new CustomException(
      'Association introuvable',
      HttpStatus.NOT_FOUND,
      '404',
    );
  } */

  //********************************************?   POST ******
  @Post(':event_id/task')
  async createTask(
    @Param('event_id') event_id: string,
    @Body() createTaskDto: CreateTaskDto,
  ): Promise<Task> {
    // Condition de vérification si l'identifiant de l'événement n'est pas dans la base de données
    const existingEvent = await this.taskService.findEvent({
      id: Number(event_id),
    });
    console.log('🧙🏽‍♂️ ~ TaskController ~ existingEvent:', existingEvent); // ! dev tool
    if (!existingEvent) {
      throw new CustomException(
        'Evénement introuvable',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }

    // Condition de vérification si le nom de la tâche est valide
    if (!Object.values(EnumTask).includes(createTaskDto.name as EnumTask)) {
      throw new CustomException(
        'Invalid task name',
        HttpStatus.BAD_REQUEST,
        '400',
      );
    }

    // Condition de vérification si la compétence de la tâche est valide
    if (!Object.values(EnumSkill).includes(createTaskDto.skills as EnumSkill)) {
      throw new CustomException(
        'Invalid task skill',
        HttpStatus.BAD_REQUEST,
        '400',
      );
    }

    // Associer la tâche à l'événement
    createTaskDto.event_id = Number(event_id);
    console.log('🧙🏽‍♂️ ~ TaskController ~ createTaskDto:', createTaskDto); // ! dev tool

    // Créer la tâche
    const createdTask = await this.taskService.createTask({
      name: createTaskDto.name,
      description: createTaskDto.description,
      skills: createTaskDto.skills,
      Event: {
        connect: { id: createTaskDto.event_id }, // Liaison à un événement via son id
      },
      created_at: new Date(),
      updated_at: new Date(),
    });
    console.log('🧙🏽‍♂️ ~ TaskController ~ createdTask:', createdTask); // ! dev tool
    return {
      ...createdTask,
      event_id: Number(event_id),
    };
  }

  //********************************************?   GET ******
  //********************************find task by id */
  @Get(':event_id/task/:task_id')
  async findTaskById(
    @Param('event_id') event_id: string,
    @Param('task_id') task_id: string,
  ): Promise<Task> {
    //Condition de vérification si l'identifiant de l'événement n'est pas dans la base de données
    const existingEvent = await this.taskService.findEvent({
      id: Number(event_id),
    });
    if (!existingEvent) {
      throw new CustomException(
        'Evénement introuvable',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }

    //Condition de vérification si l'identifiant de la tâche n'est pas dans la base de données
    const existingTask = await this.taskService.findTaskById(Number(task_id));
    if (!existingTask || existingTask.event_id !== Number(event_id)) {
      throw new CustomException(
        'Tâche introuvable pour cet événement',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }
    return existingTask;
  }
  //* ************************************find tasks by Event id */
  @Get(':event_id/tasks')
  async findTasksByEventId(
    @Param('event_id') event_id: string,
    /* @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('orderBy') orderBy?: string, */
  ): Promise<Task[]> {
    /* const params = {
      skip: skip ? Number(skip) : undefined,
      take: take ? Number(take) : undefined,
      orderBy: orderBy ? { [orderBy]: 'asc' } : undefined,
    }; */
    //Condition de vérification si l'identifiant de l'événement n'est pas dans la base de données
    const existingTasksForEvent = await this.taskService.findTasksByEventId(
      Number(event_id) /* ,
      params, */,
    );
    if (!existingTasksForEvent) {
      throw new CustomException(
        'Evénement introuvable',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }

    return existingTasksForEvent;
  }

  //********************************************?   UPDATE ******
  @Patch(':event_id/task/:task_id')
  async updateTask(
    @Param('event_id') event_id: string, // Récupère l'ID de l'événement de la tâche à mettre à jour
    @Param('task_id') task_id: string, // Récupère l'ID de la tâche à mettre à jour
    @Body() updateTaskDto: UpdateTaskDto, // Récupère les données de mise à jour depuis le body
  ): Promise<Task> {
    // 0. Vérifier si l'événement existe dans la base de données
    const existingEvent = await this.taskService.findEvent({
      id: Number(event_id),
    });
    // console.log('🧙🏽‍♂️ ~ TaskController ~ existingEvent:', existingEvent); // ! dev tool

    if (!existingEvent) {
      throw new CustomException(
        'Evénement introuvable',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }
    // 1. Vérifier si la tâche existe dans la base de données
    const existingTask = await this.taskService.findTaskById(Number(task_id));
    // console.log('🧙🏽‍♂️ ~ TaskController ~ existingTask:', existingTask); // ! dev tool

    if (!existingTask) {
      throw new CustomException(
        'Tâche introuvable',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }

    // 2. Vérifier si le nom de la tâche est valide (si présent dans la mise à jour)
    if (
      updateTaskDto.name &&
      !Object.values(EnumTask).includes(updateTaskDto.name as EnumTask)
    ) {
      throw new CustomException(
        'Nom de tâche invalide',
        HttpStatus.BAD_REQUEST,
        '400',
      );
    }

    // 3. Vérifier si la compétence est valide (si présente dans la mise à jour)
    if (
      updateTaskDto.skills &&
      !Object.values(EnumSkill).includes(updateTaskDto.skills as EnumSkill)
    ) {
      throw new CustomException(
        'Compétence invalide',
        HttpStatus.BAD_REQUEST,
        '400',
      );
    }

    // 4. Mettre à jour la tâche
    const updatedTask = await this.taskService.updateTask(Number(task_id), {
      ...updateTaskDto, // Transférer les champs de mise à jour depuis le DTO
      updated_at: new Date(), // Mettre à jour la date de modification
    });

    return updatedTask;
  }

  //********************************************?   DELETE ******
  @Delete(':event_id/task/:task_id')
  async deleteTask(
    @Param('event_id') event_id: string,
    @Param('task_id') task_id: string,
  ): Promise<Task> {
    //Condition de vérification si l'identifiant de l'événement n'est pas dans la base de données
    const existingEvent = await this.taskService.findEvent({
      id: Number(event_id),
    });
    if (!existingEvent) {
      throw new CustomException(
        'Evénement introuvable',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }

    //Condition de vérification si l'identifiant de la tâche n'est pas dans la base de données
    const existingTask = await this.taskService.findTaskById(Number(task_id));
    if (!existingTask || existingTask.event_id !== Number(event_id)) {
      throw new CustomException(
        'Tâche introuvable pour cet événement',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }

    return this.taskService.deleteTask(Number(task_id));
  }

  //Ajout commentaire pour push Vol-77
}
