import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  UseFilters,
} from '@nestjs/common';
import { HttpExceptionFilter } from 'src/exceptions/custom_exception.filter';
import { UserService } from './user.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { CustomException } from 'src/exceptions/custom_exception.exception';

@Controller('user')
@UseFilters(new HttpExceptionFilter()) // Utilisation du filtre HttpExceptionFilter sur le contrôleur UserController pour intercepter les exceptions de type CustomException et les gérer avec le filtre HttpExceptionFilter
export class UserController {
  constructor(private readonly userService: UserService) {}

  //********************************************************************************CreateUser

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    createUserDto.birthdate = new Date(createUserDto.birthdate);
    const existingUser = await this.userService.findByEmail(
      createUserDto.email,
    );
    // Si l'email existe déjà, renvoyer une erreur. Sinon, retourner la création d'un nouveau user
    if (existingUser) {
      throw new CustomException(
        'Email déjà utilisé',
        HttpStatus.CONFLICT,
        'EMAIL_CONFLICT',
      );
    }
    return this.userService.createUser(createUserDto);
  }

  @Get(':id')
  async user(@Param('id') id: string) {
    const alreadyExistId = await this.userService.findUserById(+id);

    // Si l'id existe déjà, renvoyer une erreur. Sinon, retourner la récupération du user
    if (!alreadyExistId) {
      throw new CustomException(
        'Id introuvable',
        HttpStatus.NOT_FOUND,
        'ID_NOT_FOUND',
      );
    }
    return this.userService.findUser({ id: Number(id) });
  }

  //********************************************************************************findAllUser
  @Get('users')
  async findAllUser() {
    return this.userService.findAllUser({});
  }

  //********************************************************************************findUserById
  @Get('user/:id')
  async findUserById(id: number) {
    return this.userService.findUserById(id);
  }
}
