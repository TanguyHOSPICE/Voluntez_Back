import { EnumUserStatus, EnumSkill, EnumRole } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsDate()
  // @IsNotEmpty()
  // Transforme la date en objet Date pour la validation  (class-transformer)
  @Type(() => Date)
  birthdate: Date;

  @IsOptional()
  @IsEnum(EnumRole)
  role?: EnumRole;

  @IsString()
  refreshtoken?: string;
}
