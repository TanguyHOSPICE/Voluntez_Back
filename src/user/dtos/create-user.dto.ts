import { EnumUserStatus, EnumSkill, EnumRole } from '@prisma/client';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;
  @IsString()
  @IsNotEmpty()
  password: string;
  @IsString()
  firstname: string;
  @IsString()
  lastname: string;
  @IsEnum(EnumUserStatus)
  status: EnumUserStatus;

  @IsDate()
  @IsNotEmpty()
  birthdate: Date;
  @IsPhoneNumber()
  phone: string;
  @IsEnum(EnumRole)
  role: EnumRole;
  // @IsDate()
  // createdAt: Date;
  // @IsDate()
  // updatedAt: Date;
  @IsEnum(EnumSkill)
  skill: EnumSkill;
}
