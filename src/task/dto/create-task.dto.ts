import { EnumSkill, EnumTask } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNotEmptyObject,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateTaskDto {
  @IsEnum(EnumTask)
  @IsNotEmpty()
  name: EnumTask;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsEnum(EnumSkill)
  @IsNotEmpty()
  skills: EnumSkill;

  @IsInt()
  @IsNotEmpty()
  event_id: number;

  @IsInt()
  @IsNotEmpty()
  user_id: number;
}
