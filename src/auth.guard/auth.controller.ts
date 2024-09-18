import {
  Body,
  Controller,
  HttpException,
  HttpStatus,
  Post,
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
    //check body email
    const user = await this.userService.findUser({ email: body.email });
    // console.log('🚀 ~ AuthController ~ user:', user); // ! dev tool

    // Condition pour vérifier si l'utilisateur existe déjà
    if (user) {
      throw new HttpException('already exist', HttpStatus.CONFLICT);
    }

    //Vérification de la majorité
    const birthdate = new Date(body.birthdate);
    // console.log('🧙🏽‍♂️ ~ AuthController ~ signup ~ birthdate:', birthdate); // ! dev tool

    const isMajor = this.authService.isMajor(birthdate);
    if (!isMajor) {
      throw new HttpException('you are not major', HttpStatus.CONFLICT);
    }
    console.log('🧙🏽‍♂️ ~ AuthController ~ signup ~ isMajor:', isMajor);

    //hash password
    body.password = await this.authService.hash(body.password);
    //create user
    const userCreated = {
      body,
    };
    // console.log('🚀 ~ AuthController ~ userCreated:', userCreated); // ! dev tool

    //Instanciation d'un nouvel utilisateur
    const new_user = await this.userService.createUser(body);

    return { user: new_user };
  }

  //********************************************************************************signIn
  @Post('signin')
  async signin(@Body() body: SigninDto) {
    console.log(process.env.SECRET_KEY); // ! dev tool

    //verification body email
    const user = await this.userService.findUser(
      { email: body.email },
      {
        id: true,
        email: true,
        password: true,
      },
    );
    // console.log('🚀 ~ AuthController ~ user:', user); // ! dev tool

    if (!user) {
      throw new HttpException("credentials don't match", HttpStatus.CONFLICT);
    }

    // comparaison hash password
    const compare: boolean = await this.authService.compare(
      body.password,
      user.password,
    );
    // console.log('🚀 ~ AuthController ~ compare:', compare); // ! dev tool
    if (!compare) {
      throw new HttpException("credentials don't match", HttpStatus.CONFLICT);
    }

    //creation token
    const payload = { sub: user.id, username: user.firstname };
    const access_token = await this.jwtService.signAsync(payload, {
      secret: process.env.SECRET_KEY,
      expiresIn: '5m',
    });
    const refresh_token = await this.jwtService.signAsync(payload, {
      secret: process.env.REFRESH_SECRET_KEY,
      expiresIn: '1h',
    });
    // console.log('🚀 ~ AuthController ~ access_token:', access_token); // ! dev tool
    // console.log('🚀 ~ AuthController ~ refresh_token:', refresh_token); // ! dev tool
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
  @Post('refreshToken')
  async refreshToken(@Req() req: RequestWithRefreshToken) {
    // Vérification que refreshToken est présent dans le corps de la requête,qu'il n'est pas expiré et qu'il est valide (secret_key)
    const userByRefreshToken = await this.userService.findUserByRefreshToken(
      req.refreshToken,
    );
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
    // Création d'un nouveau token d'accès
    const accessToken = await this.jwtService.signAsync(userPayload, {
      secret: process.env.SECRET_KEY,
      expiresIn: '5m',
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
