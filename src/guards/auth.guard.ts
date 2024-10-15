import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { UserService } from 'src/user/user.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Instancie request
    const request: Request = context.switchToHttp().getRequest();

    // 2. Extrait le token JWT du header Authorization de la requête HTTP entrante
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      console.log('🧙🏽‍♂️ ~ AuthGuard ~ No token found, unauthorized ~ 401'); // ! dev tool
      throw new UnauthorizedException(); // Erreur 401
    }

    try {
      // 3. Vérifie le token JWT en utilisant une clé secrète (secret_key)
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.SECRET_KEY, // Vérifie que le token provient bien de notre serveur
      });
      // 4. Assigne le payload (données de l'utilisateur) à request.user (payload.sub = id de l'utilisateur et payload.role = rôle de l'utilisateur)
      request['user'] = /* { id: payload.sub, role: payload.role } */ payload;

      console.log('👤 ~ AuthGuard ~ payload (user):', payload); // ! dev tool
      console.log('👤 ~ AuthGuard ~ User ID:', payload.sub); // ! dev tool

      // Vérification que l'utilisateur existe dans la base de données
      const userFromDb = await this.userService.findUserById(payload.sub);
      if (!userFromDb) {
        throw new UnauthorizedException('User not found');
      }

      // 5. Attache le refreshToken à la requête si besoin
      request['refreshToken'] = token;
    } catch (error) {
      // Si le token JWT n'est pas valide ou a expiré, une exception Unauthorized est levée
      console.log('🧙🏽‍♂️ ~ AuthGuard ~ Token verification failed:', error.message); // ! dev tool
      throw new UnauthorizedException('Invalid or expired token'); // Erreur 401
    }

    // 6. Si l'utilisateur a été extrait et attaché à la requête, on l'autorise
    return true; // Authorized (200)
  }

  // Méthode pour extraire le token JWT du header Authorization
  private extractTokenFromHeader(request: Request): string | undefined {
    // Destructure le header Authorization en type et token  (Bearer token) (aurait pu être instancié comme : const token = request.headers.authorization.split(' ')[1] ?? undefined; const type = request.headers.authorization.split(' ')[0] ?? undefined;)
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
