import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

import { JwtService } from '@nestjs/jwt';
import { EnumRole } from '@prisma/client';
import { ROLES_KEY } from 'src/decorators/roles.decorators';
import { UserService } from 'src/user/user.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private userService: UserService, // Injecter UserService pour obtenir les rôles depuis la base de données
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<EnumRole[]>(
      ROLES_KEY, // la clé de notre décorateur @Roles()
      [context.getHandler(), context.getClass()],
    );
    console.log('🔍 ~ RolesGuard ~ Required Roles:', requiredRoles); // ! dev tool: Affiche les rôles requis pour cette route

    // Vérifier si aucun rôle n'est requis
    if (!requiredRoles) {
      console.log(
        '✅ ~ RolesGuard ~  No specific role required, access granted.',
      ); // ! dev tool: Pas de rôle spécifique requis accès autorisé
      return true; // Pas de rôle requis
    }
    // Récupère le contexte de l'exécution (la requête) pour obtenir l'utilisateur authentifié à partir de la requête
    const request = context.switchToHttp().getRequest();

    // Récupère l'utilisateur authentifié à partir de la requête
    const user = request.user;
    console.log('👤~ RolesGuard ~ User info from request:', user); // ! dev tool: Affiche les informations de l'utilisateur

    // Vérifiez si l'utilisateur existe
    if (!user || !user.id) {
      throw new ForbiddenException('User not found or not authenticated');
    }

    // Récupérer les rôles à partir de la base de données
    const userFromDb = await this.userService.findUserById(user.id);
    console.log('👤 ~ RolesGuard ~ User from DB:', userFromDb); // ! dev tool

    // Vérifiez si l'utilisateur appartient à l'association
    /* const requiredAssociationId = request.params.association_id; 
    if (
      !userFromDb.associations.some(
        (a) => a.association.id === +requiredAssociationId,
      )
    ) {
      throw new ForbiddenException('User does not belong to this association');
    } */

    // Instancie hasRole pour vérifier si l'utilisateur a le rôle requis en bouclant sur les rôles requis pour cette route
    const hasRole = requiredRoles.some((role) =>
      userFromDb.role.includes(role),
    );
    console.log('🧙🏽‍♂️ ~ RolesGuard ~ canActivate ~ user.role:', user.role); // ! dev tool: Affiche le rôle de l'utilisateur
    console.log('🔍 ~ RolesGuard ~  User has required role:', hasRole); // ! dev tool: Affiche si l'utilisateur a le rôle requis

    return hasRole; // Vérifie si l'utilisateur a le rôle requis
  }
}
