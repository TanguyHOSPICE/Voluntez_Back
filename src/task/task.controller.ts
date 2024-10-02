import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { PrismaService } from '../../prisma/prisma.service';
import { EnumRole, EnumSkill, EnumTask, Task, Event } from '@prisma/client';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CustomException } from 'src/exceptions/custom_exception.exception';
import { HttpExceptionFilter } from 'src/exceptions/custom_exception.filter';
import { AuthGuard } from 'src/guards/auth.guard';
import { Roles } from 'src/decorators/roles.decorators';
import { RolesGuard } from 'src/guards/roles.guard';
// import { User } from 'src/decorators/user.decorator';

@Controller(':association_id/')
@UseFilters(new HttpExceptionFilter())
@UseGuards(AuthGuard, RolesGuard)
export class TaskController {
  constructor(private readonly taskService: TaskService) {} // Injecte le service TaskService

  //********************************************?   POST ******
  @Post(':event_id/task')
  @Roles(EnumRole.ADMIN, EnumRole.ORGANIZER)
  async createTask(
    @Param('event_id') event_id: string,
    @Body() createTaskDto: CreateTaskDto,
    @Req() req: any, // extraire l'utilisateur authentifié à partir de req.user
  ): Promise<Task> {
    // console.log(
    //   '***************************************** ~ TaskController ~🌐***** Starting task creation ****🌐',
    // ); // ! dev tool
    // console.log('~ TaskController ~📥 Received event_id:', event_id); // ! dev tool
    // console.log('~ TaskController ~📥 Received Task DTO:', createTaskDto); // ! dev tool

    const existingEvent =
      await this.taskService.findEventIncludeAssociationAndUserId({
        id: +event_id,
      });
    // console.log('🔍~ TaskController ~ existingEvent:', existingEvent); // ! dev tool

    if (!existingEvent) {
      throw new CustomException(
        'Evénement introuvable',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }

    // Récupérer l'utilisateur authentifié depuis le JWT via `req.user`
    const currentUser = req.user;
    // console.log('👤~ TaskController ~ currentUser:', currentUser); // ! dev tool

    // Vérifier si l'utilisateur fait partie de l'association et a un rôle suffisant
    const isAuthorized = existingEvent.Association?.users.some(
      (user) =>
        user.user_id === currentUser.id &&
        (currentUser.role === EnumRole.ADMIN ||
          currentUser.role === EnumRole.ORGANIZER),
    );

    if (!isAuthorized) {
      throw new CustomException(
        'Unauthorized to create task for this event',
        HttpStatus.FORBIDDEN,
        '403',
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
    createTaskDto.event_id = +event_id;
    // console.log(
    //   '📤 ~ TaskController ~ createTaskDto: Task is about to be created',
    //   createTaskDto,
    // ); // ! dev tool

    // Créer la tâche
    const createdTask = await this.taskService.create({
      name: createTaskDto.name,
      description: createTaskDto.description,
      skills: createTaskDto.skills,
      Event: {
        connect: { id: createTaskDto.event_id },
      },
      created_at: new Date(),
      updated_at: new Date(),
    });

    // console.log('✅ ~ TaskController ~ createdTask:', createdTask); // ! dev tool

    return {
      ...createdTask,
      event_id: +event_id,
    };
  }
  //********************************************?   GET ******
  //********************************find task by id */
  @Get(':event_id/task/:task_id')
  async findTaskById(
    @Param('event_id') event_id: string,
    @Param('task_id') task_id: string,
  ): Promise<Task> {
    // console.log(
    //   '****************************************************** ~ TaskController ~ findTaskById ~🌐 Starting task search by ID 🌐',
    // ); // ! dev tool
    // console.log('🔍 ~ TaskController ~ findTaskById ~ event_id:', event_id); // ! dev tool
    // console.log('🔍 ~ TaskController ~ findTaskById ~ task_id:', task_id); // ! dev tool
    //Condition de vérification si l'identifiant de l'événement n'est pas dans la base de données
    const existingEvent = await this.taskService.findEvent({
      id: +event_id,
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
    if (!existingTask || existingTask.event_id !== +event_id) {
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
  ): Promise<Task[]> {
    //Condition de vérification si l'identifiant de l'événement n'est pas dans la base de données
    const existingTasksForEvent = await this.taskService.findTasksByEventId(
      +event_id /* ,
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
    @Req() req: any, // Récupère l'utilisateur authentifié depuis le JWT
  ): Promise<Task> {
    // 0. Vérifier si l'événement existe dans la base de données
    const existingEvent = await this.taskService.findEvent({
      id: +event_id,
    });
    // console.log('🧙🏽‍♂️ ~ TaskController ~ existingEvent:', existingEvent); // ! dev tool

    if (!existingEvent) {
      throw new CustomException(
        'Evénement introuvable',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }
    // Récupérer l'utilisateur authentifié depuis le JWT via `req.user`
    const currentUser = req.user;
    // console.log('👤~ TaskController ~ currentUser:', currentUser); // ! dev tool

    // Vérifier si l'utilisateur fait partie de l'association et a un rôle suffisant
    // ? **************************************************************************************************************** to be checked:
    /* const isAuthorized = existingEvent.Association?.users.some(
      (user) =>
        user.user_id === currentUser.id &&
        (currentUser.role === EnumRole.ADMIN ||
          currentUser.role === EnumRole.ORGANIZER),
    ); 
    
    
    if (!isAuthorized) {
      throw new CustomException(
        'Unauthorized to create task for this event',
        HttpStatus.FORBIDDEN,
        '403',
      );
    }*/

    // Vérifier si la tâche existe dans la base de données
    const existingTask = await this.taskService.findTaskById(+task_id);
    // console.log('🧙🏽‍♂️ ~ TaskController ~ existingTask:', existingTask); // ! dev tool

    if (!existingTask) {
      throw new CustomException(
        'Tâche introuvable',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }

    // Vérifier si le nom de la tâche est valide (si présent dans la mise à jour)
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

    // Vérifier si la compétence est valide (si présente dans la mise à jour)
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

    // Mettre à jour la tâche
    const updatedTask = await this.taskService.update(+task_id, {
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
      id: +event_id,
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
    if (!existingTask || existingTask.event_id !== +event_id) {
      throw new CustomException(
        'Tâche introuvable pour cet événement',
        HttpStatus.NOT_FOUND,
        '404',
      );
    }

    return this.taskService.delete(+task_id);
  }
}
