import { fakerFR as faker } from '@faker-js/faker';
import {
  PrismaClient,
  User,
  Association,
  Event,
  Task,
  EnumTask,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = await createUser(10);
  const associations = await createAssociations();
  const events = await createEvents(10, users, associations);
  await createEvents(10, users, associations);
}

const createUser = async (number: number): Promise<User[]> => {
  const users = [];
  while (number) {
    users.push(
      await prisma.user.create({
        data: {
          email: faker.internet.email(),
          firstname: faker.person.firstName(),
          lastname: faker.person.lastName(),
          password: faker.internet.password(),
          phone: faker.phone.number(),
          role: 'ORGANIZER',
          status: 'VALIDATED_EMAIL',
          birthdate: faker.date.birthdate({ min: 18, max: 65, mode: 'age' }),
          created_at: new Date(),
          updated_at: new Date(),
        },
      }),
    );
    number--;
  }
  return users;
};

const createAssociations = async (): Promise<Association[]> => {
  const associations = [];
  associations.push(
    await prisma.association.upsert({
      where: { name: 'association #1' },
      update: {},
      create: {
        name: 'association #1',
        siren: faker.number.int({ min: 100000000, max: 999999999 }),
        email: faker.internet.email(),
        logo: faker.image.avatar(),
        status: 'VALIDATED',
        created_at: new Date(),
        updated_at: new Date(),
      },
    }),
  );
  associations.push(
    await prisma.association.upsert({
      where: { name: 'association #2' },
      update: {},
      create: {
        name: 'association #2',
        siren: faker.number.int({ min: 100000000, max: 999999999 }),
        email: faker.internet.email(),
        logo: faker.image.avatar(),
        status: 'VALIDATED',
        created_at: new Date(),
        updated_at: new Date(),
      },
    }),
  );
  return associations;
};

const createEvents = async (
  number: number,
  users: User[],
  associations: Association[],
): Promise<Event[]> => {
  const events = [];
  while (number) {
    events.push(
      await prisma.event.create({
        data: {
          title: faker.word.noun(), // Assuming 'title' is the correct property name
          start: faker.date.future(),
          end: faker.date.future(),
          description: faker.lorem.sentence(),
          participants_max: faker.number.int({ min: 10, max: 100 }),
          address: faker.location.streetAddress(),
          zip: faker.number.int({ min: 10000, max: 99999 }),
          city: faker.location.city(),
          users: {
            create: [
              {
                user_id: users[getRandomNumber(users.length)].id,
                status: 'IN_PROGRESS',
                participation_validation: false,
              },
            ],
          },
          Association: {
            connect: {
              id: associations[getRandomNumber(associations.length)].id,
            },
          },
          task: {
            create: [
              {
                name: getRandomEnumTask(),
                description: faker.lorem.sentence(),
                created_at: new Date(),
                updated_at: new Date(),
              },
            ],
          },
          created_at: new Date(),
          updated_at: new Date(),
        },
      }),
    );
    number--;
  }
  return events;
};

/* const createStudents = async (number: number, events: Event[]) => {
  while (number) {
    await prisma.student.create({
      data: {
        email: faker.internet.email(),
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        eventId: events[getRandomNumber(events.length)].id,
      },
    });
    number--;
  }
}; */

const getRandomNumber = (max: number): number => {
  return Math.floor(Math.random() * max);
};

const getRandomEnumTask = (): EnumTask => {
  const tasks: EnumTask[] = [
    EnumTask.CLEANING,
    EnumTask.SECURITY,
    EnumTask.TICKETING,
    EnumTask.RESTAURANT,
    EnumTask.BAR,
    EnumTask.INSTALLATION,
  ];
  return tasks[getRandomNumber(tasks.length)];
};

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
