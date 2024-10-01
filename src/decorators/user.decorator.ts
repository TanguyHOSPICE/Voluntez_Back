import { createParamDecorator, ExecutionContext } from '@nestjs/common';
// createParamDecorator Fonction de NestJS utilisée pour créer des décorateurs de paramètre personnalisés
// ExecutionContext Interface de NestJS qui fournit des informations sur le contexte d'exécution actuel

// Instancie un décorateur de paramètre personnalisé appelé User  prend une fonction "createParamDecorator" qui prend deux arguments: data (Paramètre optionnel qui peut être passé au décorateur(non utilisé ici)) et ctx (Contexte d'exécution de la requête HTTP et permet d'accéder à la requête HTTP et à la réponse HTTP)
export const User = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest(); // Méthode switchToHttp() de ExecutionContext pour accéder à la requête HTTP
    return request.user; // Renvoie l'utilisateur de la requête HTTP. Cela suppose que l'utilisateur a été ajouté à la requête par un middleware ou un guard
  },
);

//permet d'extraire l'utilisateur de la requête HTTP et de l'injecter directement dans les méthodes de contrôleur en tant que paramètre.
