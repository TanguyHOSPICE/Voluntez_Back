import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Put,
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
import { AuthService } from 'src/auth/auth.service';

@Controller('user')
@UseFilters(new HttpExceptionFilter()) // Utilisation du filtre HttpExceptionFilter sur le contrôleur UserController pour intercepter les exceptions de type CustomException et les gérer avec le filtre HttpExceptionFilter
@UseGuards(AuthGuard) // Utilisation du garde AuthGuard sur le contrôleur UserController pour protéger les routes de l'API REST
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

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
  // @Put(':id')
  // async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
  //   const alreadyExistId = await this.userService.findUserById(+id);

  //   // Si l'id n'existe pas, renvoyer une erreur. Sinon, retourner la mise à jour du user
  //   if (!alreadyExistId) {
  //     throw new CustomException(
  //       'Id introuvable',
  //       HttpStatus.NOT_FOUND,
  //       'ID_NOT_FOUND',
  //     );
  //   }

  //   const updatedUser = await this.userService.updateUser({
  //     where: { id: Number(id) },
  //     data: updateUserDto,
  //   });

  //   return updatedUser;
  // }
  @Put(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const existingUser = await this.userService.findUserById(+id);

    if (!existingUser) {
      throw new CustomException(
        'Id introuvable',
        HttpStatus.NOT_FOUND,
        'ID_NOT_FOUND',
      );
    }

    // Vérifier si l'email ou le mot de passe ont été modifiés
    let isEmailModified = updateUserDto.email;
    let isPasswordModified = updateUserDto.password;

    // let updatedUser = null;

    // Si le mot de passe est modifié, le hacher avant de le stocker
    if (isPasswordModified && isPasswordModified !== existingUser.password) {
      updateUserDto.password = await this.authService.hash(isPasswordModified);
    }

    // Mise à jour des informations de l'utilisateur
    const userUpdated = await this.userService.updateUser({
      where: { id: Number(id) },
      data: updateUserDto,
    });
    console.log('🚀~ Updated User Password:', userUpdated.password); // ! dev tool
    // Si l'email ou le mot de passe est modifié, régénérer les tokens
    if (
      (isEmailModified && isEmailModified !== existingUser.email) ||
      (isPasswordModified && isPasswordModified !== existingUser.password)
    ) {
      const tokens = await this.authService.generateTokens(
        userUpdated.id,
        userUpdated.email,
      );
      await this.userService.updateUser({
        where: { id: Number(id) },
        data: { refreshToken: tokens.refreshToken },
      });

      // Retourne l'utilisateur avec les nouveaux tokens
      return {
        user: userUpdated,
        tokens,
      };
    }

    return userUpdated;
  }
  // async updateUser(
  //   @Param('id') id: string,
  //   @Body() updateUserDto: UpdateUserDto,
  // ) {
  //   const existingUser = await this.userService.findUserById(+id);

  //   if (!existingUser) {
  //     throw new CustomException(
  //       'Id introuvable',
  //       HttpStatus.NOT_FOUND,
  //       'ID_NOT_FOUND',
  //     );
  //   }

  //   // Fusionner les données existantes avec celles envoyées dans updateUserDto
  //   const updatedData = {
  //     ...existingUser,
  //     ...updateUserDto,
  //     associations: {
  //       set:
  //         updateUserDto.associations?.map((associationId) => ({
  //           user_id_association_id: {
  //             // Utiliser l'ID de l'utilisateur
  //             user_id: existingUser.id,
  //             // ID de l'association
  //             association_id: associationId,
  //           },
  //         })) || [],
  //     },
  //   };

  //   // Si le mot de passe est modifié, le hacher avant de le stocker
  //   if (
  //     updateUserDto.password &&
  //     updateUserDto.password !== existingUser.password
  //   ) {
  //     updatedData.password = await this.authService.hash(
  //       updateUserDto.password,
  //     );
  //   }

  //   // Mise à jour des informations de l'utilisateur
  //   const userUpdated = await this.userService.updateUser({
  //     where: { id: Number(id) },
  //     data: updatedData,
  //   });

  //   // Si l'email ou le mot de passe est modifié, régénérer les tokens
  //   if (
  //     updateUserDto.email !== existingUser.email ||
  //     updateUserDto.password !== existingUser.password
  //   ) {
  //     const tokens = await this.authService.generateTokens(
  //       userUpdated.id,
  //       userUpdated.email,
  //     );
  //     await this.userService.updateUser({
  //       where: { id: Number(id) },
  //       data: { refreshToken: tokens.refreshToken },
  //     });

  //     // Retourner l'utilisateur avec les nouveaux tokens
  //     return {
  //       user: userUpdated,
  //       tokens,
  //     };
  //   }

  //   // Retourner l'utilisateur mis à jour
  //   return userUpdated;
  // }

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

  // async update(
  //   @Param('id') id: string,
  //   @Body() updateUserDto: UpdateUserDto,
  //   @Req() req: Request,
  // ) {
  //   // Initialiser les données de mise à jour du user
  //   const userId = (req as RequestWithUser).user.id;
  //   console.log('🧙🏽‍♂️ ~ UserController ~ userId:', userId);
  //   const alreadyExistId = await this.userService.findUserById(+userId);
  //   console.log('🧙🏽‍♂️ ~ UserController ~ alreadyExistId:', alreadyExistId);

  //   // Si l'id n'existe pas, renvoyer une erreur. Sinon, retourner la mise à jour du user
  //   if (!alreadyExistId) {
  //     throw new CustomException(
  //       'Id introuvable',
  //       HttpStatus.NOT_FOUND,
  //       'ID_NOT_FOUND',
  //     );
  //   }

  //   const updatedUser = await this.userService.updateUser({
  //     where: { id: Number(id) },
  //     data: updateUserDto,
  //   });

  //   // Générer de nouveaux tokens
  //   const { accessToken, refreshToken } =
  //     await this.authService.generateTokens(updatedUser);

  //   return { user: updatedUser, accessToken, refreshToken };
  // }
}
