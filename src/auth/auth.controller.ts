import {
  Body,
  Controller,
  HttpException,
  HttpStatus,
  Post,
  Put,
  Req,
  UnauthorizedException,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';

import { SigninDto } from './dtos/signin.dto';
import { UserService } from 'src/user/user.service';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { SignupDto } from './dtos/signup.dto';
import { Prisma, EnumUserStatus } from '@prisma/client';
import { HttpExceptionFilter } from 'src/exceptions/custom_exception.filter';
import { AuthGuard } from '../guards/auth.guard';
import { UpdateUserDto } from 'src/user/dtos/update-user.dto';
import { CustomException } from 'src/exceptions/custom_exception.exception';

interface RequestWithUser extends Request {
  user: {
    id: string;
  };
}
interface RequestWithRefreshToken extends Request {
  refreshToken: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  //********************************************************************************signUp

  @Post('signup')
  async signup(@Body() body: Prisma.UserCreateInput) {
    console.log('🧙🏽‍♂️ ~ AuthController ~ signup ~ body:', body); // ! dev tool
    //check body email
    const user = await this.userService.findUser({ email: body.email });
    console.log('🚀 ~ AuthController ~ user:', user); // ! dev tool

    // Condition pour vérifier si l'utilisateur existe déjà
    if (user) {
      throw new HttpException('already exist', HttpStatus.CONFLICT);
    }

    //Vérification de la majorité
    const birthdate = new Date(body.birthdate);
    const isMajor = this.authService.isMajor(birthdate);
    console.log('🔍 ~ AuthController ~ signup ~ User birthdate:', birthdate); // ! dev tool
    console.log('🔍 ~ AuthController ~ signup ~ User is major:', isMajor); // ! dev tool

    if (!isMajor) {
      throw new HttpException('you are not major', HttpStatus.CONFLICT);
    }

    //hash password = cryptage/chiffrement du mot de passe => toujours la même taille + sens unique (On ne dé HASH pas)
    // + même si mdp sont quasiment ressemblant donneront des hashs totalement diff => bcrypt => 10 tours de chiffrement
    // (plus il y a de tours plus c'est sécurisé mais plus c'est long)
    body.password = await this.authService.hash(body.password);
    //creation user
    //Instanciation d'un nouvel utilisateur
    const newUser = await this.userService.createUser(body);
    console.log('✅ ~ AuthController ~ signup ~ User created:', newUser); // ! dev tool
    return { user: newUser };
  }

  //********************************************************************************signIn
  @Post('signin')
  async signin(@Body() body: SigninDto) {
    console.log('🧙🏽‍♂️ ~ AuthController ~ signin ~ body:', body); // ! dev tool
    // console.log(process.env.SECRET_KEY); // ! dev tool

    //verification body email
    const user = await this.userService.findUser(
      { email: body.email },
      {
        id: true,
        email: true,
        password: true,
        role: true,
      },
    );
    console.log('🚀 ~ AuthController ~ user:', user); // ! dev tool

    if (!user) {
      throw new HttpException("credentials don't match", HttpStatus.CONFLICT);
    }

    // comparaison hash password
    const compare: boolean = await this.authService.compare(
      body.password,
      user.password,
    );
    console.log('🚀 ~ AuthController ~ compare:', compare); // ! dev tool
    if (!compare) {
      throw new HttpException("credentials don't match", HttpStatus.CONFLICT);
    }

    //creation token
    const payload = {
      sub: user.id,
      username: user.firstname /* role: user.role */, // ?
    };
    const access_token = await this.jwtService.signAsync(payload, {
      secret: process.env.SECRET_KEY,
      expiresIn: '1d',
    });
    const refresh_token = await this.jwtService.signAsync(payload, {
      secret: process.env.REFRESH_SECRET_KEY,
      expiresIn: '2d',
    });
    console.log('🚀 ~ AuthController ~ access_token:', access_token); // ! dev tool
    console.log('🚀 ~ AuthController ~ refresh_token:', refresh_token); // ! dev tool
    const updateUser = await this.userService.updateUser({
      where: { id: user.id },
      data: {
        refreshToken: refresh_token,
      },
    });
    // Retourner les tokens et l'utilisateur
    return {
      user: updateUser,
      access_token,
      refresh_token,
    };
  }

  // get refreshtoken
  // fonction pour rafraîchir le token d'accès
  async refreshToken(@Req() req: RequestWithRefreshToken) {
    // Vérification que refreshToken est présent dans le corps de la requête,qu'il n'est pas expiré et qu'il est valide (secret_key)
    const userByRefreshToken = await this.userService.findUserByRefreshToken(
      req.refreshToken,
    );
    console.log(
      '🔏 ~ AuthController ~ refreshToken ~ userByRefreshToken:',
      userByRefreshToken,
    ); // ! dev tool

    if (!userByRefreshToken) {
      throw new UnauthorizedException();
    }

    // Vérification que le token de rafraîchissement n'est pas vide
    if (userByRefreshToken.refreshToken !== '') {
      throw new UnauthorizedException();
    }
    // Récupérer l'utilisateur à partir du payload
    const userPayload = {
      sub: userByRefreshToken.id,
      name: userByRefreshToken.email,
    };
    console.log(
      '🔏 ~ AuthController ~ refreshToken ~ userPayload:',
      userPayload,
    ); // ! dev tool
    // Création d'un nouveau token d'accès
    const accessToken = await this.jwtService.signAsync(userPayload, {
      secret: process.env.SECRET_KEY,
      expiresIn: '10m',
    });
    // Création d'un nouveau token de rafraîchissement
    const refreshToken = await this.jwtService.signAsync(userPayload, {
      secret: process.env.REFRESH_SECRET_KEY,
      expiresIn: '1h',
    });
    // Mise à jour du token de rafraîchissement de l'utilisateur
    const updateUser = await this.userService.updateUser({
      where: { id: userByRefreshToken.id },
      data: { refreshToken },
    });
    // Retourner les tokens
    return {
      userByRefreshToken: updateUser,
      accessToken,
      refreshToken,
    };
  }
}
