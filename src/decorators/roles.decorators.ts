import { SetMetadata } from '@nestjs/common';
import { EnumRole } from '@prisma/client';

export const ROLES_KEY = 'ORGANIZER'; // Clé pour le décorateur Roles pour vérifier le rôle de l'utilisateur dans le fichier task.controller.ts (src/task/task.controller.ts) et user.controller.ts (src/user/user.controller.ts) et event.controller.ts (src/event/event.controller.ts) et association.controller.ts (src/association/association.controller.ts)
export const Roles = (...roles: EnumRole[]) => SetMetadata(ROLES_KEY, roles);
// cette fonction Roles est un décorateur qui utilise SetMetadata pour associer une clé (ROLES_KEY) à un ensemble de rôles (roles). Cela est souvent utilisé dans les frameworks comme NestJS pour gérer les autorisations et les rôles des utilisateurs.
// SetMetadata est une fonction qui prend une clé et une valeur et les associe à un objet ou à une fonction. Dans ce cas, la clé est ROLES_KEY et la valeur est roles. Cela signifie que lorsque vous utilisez le décorateur Roles, vous pouvez spécifier un ensemble de rôles qui seront associés à la clé ROLES_KEY.
