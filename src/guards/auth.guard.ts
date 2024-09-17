import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    // Extrait le token JWT du header Authorization de la requête HTTP entrante
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException();
    }
    try {
      //Vérifie le token JWT en utilisant une clé secrète(secret_key). Si le token est valide, le payload est extrait et assigné à la constante payload. Ce payload peut ensuite être utilisé pour authentifier l'utilisateur dans l'application
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.SECRET_KEY, // token provient bien de notre serveur === bon secret_key // expiration du token
      });
      //payload contient les informations de l'utilisateur authentifié
      request['user'] = payload;
      //token contient le refresh token
      request['refreshToken'] = token;
    } catch (error) {
      //Si le token JWT n'est pas valide, une erreur est levée et interceptée par le bloc catch qui renvoie une erreur UnauthorizedException avec le message d'erreur approprié à l'utilisateur de l'API REST (error message dynamique)
      throw new UnauthorizedException(error);
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    //Récupère le token JWT du header Authorization de la requête HTTP entrante
    const [type, token] = request.headers.authorization?.split(' ') ?? []; // Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjcsInVzZXJuYW1lIjoidG90byIsImlhdCI6MTcyNTI4NjYzOCwiZXhwIjoxNzI1Mjg2NzU4fQ.yDxXGXvaFAI4G7FJUAWCUcpDNpCTnhj_SXXHAEPip-4

    //Retourne si le type de token est Bearer sinon retourne undefined
    return type === 'Bearer' ? token : undefined; // Extrait le token JWT du header Authorization de la requête HTTP entrante
  }
}
