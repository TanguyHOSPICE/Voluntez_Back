import { Injectable } from '@nestjs/common';
import { User, Prisma } from '@prisma/client';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {} // Injection du service PrismaService dans le service UserService

  // Création d'un user selon les données passées en paramètre ( data  )
  async createUser(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({
      data,
    });
  }

  // recherche d'un user selon les données passées en paramètre ( userWhereUniqueInput  )
  async findUser(
    userWhereUniqueInput: Prisma.UserWhereUniqueInput,
    select?: Prisma.UserSelect,
  ): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: userWhereUniqueInput,
      select,
      /* select: {
        ...select,
        refreshToken: false, // Ensure refreshToken is not being queried if it doesn't exist
      }, */
    });
  }

  //Recherche d'un user selon l'email
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        email,
      },
    });
  }

  //Recherche d'un user par le refresh token
  async findUserByRefreshToken(refreshToken: string): Promise<User> {
    return this.prisma.user.findFirst({
      where: {
        refreshToken,
      },
    });
  }

  // recherche de tous les users
  async findAllUser(params: {
    skip?: number; //?skip param qui servira à paginer les résultats en sautant un certain nombre de résultats
    take?: number; //?take param qui servira à limiter le nombre de résultats renvoyés
    // cursor?: Prisma.UserWhereUniqueInput; //?cursor param qui servira à paginer les résultats en fonction d'une valeur de curseur spécifique (par exemple, un ID)
    // where?: Prisma.UserWhereInput; //?where param qui servira à filtrer les résultats en fonction de certaines conditions
    orderBy?: Prisma.UserOrderByWithRelationInput; //?orderBy param qui servira à trier les résultats en fonction de certaines colonnes
  }): Promise<User[]> {
    // Initialisation de variables pour la pagination (skip, take, cursor)
    const { skip, take, orderBy } = params;
    return this.prisma.user.findMany({
      skip,
      take,
      orderBy,
    });
  }

  // recherche de user selon l'id
  async findUserById(id: number): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        id,
      },
    });
  }

  // Update user
  async updateUser(params: {
    where: Prisma.UserWhereUniqueInput;
    data: Prisma.UserUpdateInput;
  }): Promise<User> {
    const { where, data } = params;
    return this.prisma.user.update({
      where,
      data,
    });
  }

  // Delete user
  async deleteUser(where: Prisma.UserWhereUniqueInput): Promise<User> {
    return this.prisma.user.delete({
      where,
    });
  }
}
