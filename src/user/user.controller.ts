import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { HttpExceptionFilter } from 'src/exceptions/custom_exception.filter';
import { UserService } from './user.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { CustomException } from 'src/exceptions/custom_exception.exception';
import { AuthGuard } from 'src/guards/auth.guard';
import { UpdateUserDto } from './dtos/update-user.dto';

@Controller('user')
@UseFilters(new HttpExceptionFilter()) // Utilisation du filtre HttpExceptionFilter sur le contrôleur UserController pour intercepter les exceptions de type CustomException et les gérer avec le filtre HttpExceptionFilter
@UseGuards(AuthGuard) // Utilisation du garde AuthGuard sur le contrôleur UserController pour protéger les routes de l'API REST
export class UserController {
  constructor(private readonly userService: UserService) {}

  //********************************************************************************CreateUser

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    // Initialiser la date de naissance du user
    createUserDto.birthdate = new Date(createUserDto.birthdate);
    // Vérifier si l'email existe déjà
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
  @Get()
  async findAllUsers(
    @Param('skip') skip?: string,
    @Param('take') take?: string,
    @Param('orderBy') orderBy?: string,
  ) {
    const params = {
      skip: skip ? parseInt(skip) : undefined, // parseInt() pour convertir la chaîne de caractères en nombre
      take: take ? parseInt(take) : undefined,
      orderBy: orderBy
        ? {
            [orderBy]: 'asc',
          }
        : undefined, // Si orderBy est défini, retourner un objet avec la clé orderBy et la valeur 'asc' pour trier les résultats par ordre croissant
    };
    console.log('🧙🏽‍♂️ ~ UserController ~ params:', params); // ! dev tool
    return this.userService.findAllUser(params);
  }
  //********************************************************************************findUserById
  @Get(':id')
  async findUserById(id: number) {
    return this.userService.findUserById(id);
  }

  //********************************************************************************UpdateUser
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    // updateUserDto.birthdate = new Date(updateUserDto.birthdate);
    const alreadyExistId = await this.userService.findUserById(+id);

    // Si l'id n'existe pas, renvoyer une erreur. Sinon, retourner la mise à jour du user
    if (!alreadyExistId) {
      throw new CustomException(
        'Id introuvable',
        HttpStatus.NOT_FOUND,
        'ID_NOT_FOUND',
      );
    }
    return this.userService.updateUser({
      where: { id: Number(id) },
      data: updateUserDto,
    });
  }

  //********************************************************************************DeleteUser
  @Delete(':id')
  async remove(@Param('id') id: string) {
    const alreadyExistId = await this.userService.findUserById(+id);

    // Si l'id n'existe pas, renvoyer une erreur. Sinon, retourner la suppression du user
    if (!alreadyExistId) {
      throw new CustomException(
        'Id introuvable',
        HttpStatus.NOT_FOUND,
        'ID_NOT_FOUND',
      );
    }
    return this.userService.deleteUser({ id: +id });
  }
}
