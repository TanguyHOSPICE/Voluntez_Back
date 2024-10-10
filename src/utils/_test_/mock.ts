// import { EnumSkill, EnumTask, Task, task } from '@prisma/client';
// import { fakerFR as faker, ne } from '@faker-js/faker';

// // Étape 1: Créer un mock de la classe PrismaService avec les méthodes nécessaires (findUnique, findMany, create, update, delete) pour les tests
// export const prismaMock = {
//   task: {
//     findUnique: jest.fn(),
//     findMany: jest.fn(),
//     create: jest.fn(),
//     update: jest.fn(),
//     delete: jest.fn(),
//   },
// };

// // Étape 2: Créer un mock de la classe Task (1 task). Ici on utilise faker pour générer des données aléatoires
// export const mockTask: Task = {
//   id: faker.number.int(),
//   name: EnumTask.TICKETING,
//   description: faker.lorem.sentence(5),
//   skills: EnumSkill.COLLECT_MONEY,
//   event_id: faker.number.int(),
//   created_at: new Date(),
//   updated_at: new Date(),
// };

// // Étape 3: Créer un mock de la classe Partial<Task> (1 task partiel) Simule un objet partiel de la classe Task (tous les champs ne sont pas renseignés)
// //? Attente de réponse de l'exemple PRISMA-crud-02-main??:Doit on se baser sur les champs du schema nullable?
// export const mockPartialTask: Partial<Task> = {
//   name: EnumTask.BAR,
//   description: faker.lorem.sentence(5),
//   skills: EnumSkill.NONE,
// };

// // Étape 4: Créer un mock de la classe Task[] (plusieurs tasks d'où [])
// // (faker pour générer des données aléatoires)
// export const mockTasks = (event_id: number, length: number): Task[] => {
//   return Array.from({ length }, (): Task => {
//     return {
//       ...mockTask, // Utiliser le mockTask pour générer les données aléatoires sans écraser les valeurs
//       event_id, // Ajouter l'identifiant de l'événement à chaque tâche générée
//     };
//   });
// };
