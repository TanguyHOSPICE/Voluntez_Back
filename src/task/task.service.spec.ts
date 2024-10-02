import { Test, TestingModule } from '@nestjs/testing';
import { TaskService } from './task.service';
import { PrismaService } from '../../prisma/prisma.service';
import { mockTask, mockTasks, prismaMock } from '../utils/_test_/mock';
import { Task } from '@prisma/client';
import { mock } from 'node:test';

describe('The TaskService', () => {
  // Etape 2: déclarer les variables nécessaires pour les tests
  // Le service à tester
  let taskService: TaskService;
  // Mock de la méthode findUnique
  let findUniqueMock: jest.Mock;

  // beforeEach => fonction qui sera exécutée avant chaque test de façon à "réinitialiser" les variables
  beforeEach(async () => {
    // Assigner la valeur de la méthode findUnique à findUniqueMock (créer dans le mock)
    findUniqueMock = jest.fn();

    // Etape 3: Créer un module de test avec les providers nécessaires pour les tests
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskService,
        {
          // Fournir le service PrismaService mais
          provide: PrismaService,
          // ...utiliser le mock prismaMock
          useValue: prismaMock,
        },
      ],
      // Compiler le module
    }).compile();

    // Etape 4: Récupérer le service à tester dans le module de test
    // module est une instance de TestingModule de NestJS (créé pour environnement de test).méthode: get typée avec TaskService pour récupérer le service à tester ici TaskService
    taskService = module.get<TaskService>(TaskService);

    // Etape 5: mocks des méthodes de PrismaService
    // Remettre à zéro le mock de la méthode findUnique
    prismaMock.task.findUnique.mockClear();
    // Remettre à zéro le mock de la méthode findMany
    prismaMock.task.findMany.mockClear();
    // Remettre à zéro le mock de la méthode create
    prismaMock.task.create.mockClear();
    // Remettre à zéro le mock de la méthode update
    prismaMock.task.update.mockClear();
    // Remettre à zéro le mock de la méthode delete
    prismaMock.task.delete.mockClear();
  });

  // Etape 6: Test de la méthode findOne
  describe('when the findUnique is called', () => {
    // Test 1 : doit retourner une tâche si elle existe quand la méthode findUnique est appelée
    describe('and the findUnique method returns a task', () => {
      // Déclarer une variable task de type Task
      let task: Task;

      // Réinitialiser les mocks avant chaque test
      beforeEach(() => {
        // Assigner le mockTask à la variable task
        task = mockTask;
        // Assigner le mockTask à la méthode findUnique
        prismaMock.task.findUnique.mockReturnValue(task);
      });
      // lance le test qui vérifie que la méthode findUnique a bien été appelée et que le résultat retourné est la tâche (task)
      it('should return a task', async () => {
        //
        const result = await taskService.findTaskById(task.id);
        // Vérifier que le résultat retourné est bien la tâche (task)
        expect(result).toBe(task);
        // Vérifier que la méthode findUnique a bien été appelée une seule fois
        expect(prismaMock.task.findUnique).toHaveBeenCalledTimes(1);
        // Vérifier que la méthode findUnique a bien été appelée avec l'ID de la tâche
        expect(prismaMock.task.findUnique).toHaveBeenCalledWith({
          where: { id: task.id },
        });
      });

      // Test 2 : doit retourner null si la tâche n'existe pas quand la méthode findUnique est appelée
      it('should return null if task id not exists', async () => {
        // Assigner null à la méthode findUnique
        prismaMock.task.findUnique.mockResolvedValue(null);
        // Instancier result avec la méthode findTaskById avec un ID inexistant
        const result = await taskService.findTaskById(9999999999999999999);
      });
    });
  });

  // ? *****************
  // Test : Quand la méthode findMany est appelée, elle doit retourner une liste de tâches
  describe('when the findMany method is called', () => {
    // lance le test qui vérifie que la méthode findMany a bien été appelée et que le résultat retourné est la liste de tâches (tasks)
    it('should return a list of tasks', async () => {
      // Instancier la liste de tâches (tasks)dans un tableau avec la méthode mockTasks ici event_id 1 et 3 tâches
      const multiTasks = mockTasks(1, 3);
      // Mock de la méthode findMany pour retourner la liste de tâches (tasks)
      prismaMock.task.findMany.mockReturnValue(multiTasks);
      // Instancier result avec la méthode findTasksByEventId avec un ID d'événement existant
      const result = await taskService.findTasksByEventId(1);
      // Vérifier si le résultat est égal aux nombre de tâches (tasks) dans la liste (soit la longeur du tableau multiTasks)
      expect(result).toHaveLength(multiTasks.length);
      // Vérifier que la méthode findMany a bien été appelée une seule fois
      expect(prismaMock.task.findMany).toHaveBeenCalledTimes(1);
      // Vérifier que la méthode findMany a bien été appelée avec les bons paramètres ici event_id 1
      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: { event_id: 1 },
      });
    });

    // Lance le test qui vérifie que la méthode findMany a bien été appelée et que le résultat retourné est une liste vide
    it('should return an empty list if no tasks found', async () => {
      // Mock de la méthode findMany pour retourner une liste vide
      //? ****** pourquoi pas mockReturnValue([]) ?
      prismaMock.task.findMany.mockResolvedValue([]);
      // Instancier result avec la méthode findTasksByEventId avec un ID d'événement inexistant ici 9999999999999999999
      const result = await taskService.findTasksByEventId(9999999999999999999);
      // Vérifier si le résultat est une liste vide
      expect(result).toEqual([]);
      // Vérifier que la méthode findMany a bien été appelée une seule fois
      expect(prismaMock.task.findMany).toHaveBeenCalledTimes(1);
      // Vérifier que la méthode findMany a bien été appelée avec les bons paramètres ici event_id inexistant
      expect(prismaMock.task.findMany).toHaveBeenCalledWith({
        where: { event_id: 9999999999999999999 },
      });
    });
  });
});
