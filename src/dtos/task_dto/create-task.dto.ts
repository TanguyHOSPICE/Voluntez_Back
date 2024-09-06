import {
  IsInt,
  IsNotEmpty,
  IsNotEmptyObject,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;
  // ? comme id s'ajoute après création
  //   @IsNotEmpty()
  //   @IsPositive()
  //   @IsInt()
  //   event_id: number;

  @IsString()
  @IsNotEmpty()
  skills: string[];

  //   ? Ajout des membres asso.
  @IsString()
  @IsNotEmpty()
  users: string[];

  // ? Ajout de l'event
  // @IsInt()

  @IsNotEmpty()
  Event: string; // ? event_id: number;

  //   @IsString()
  //   @IsNotEmpty()
  //   userTask: string[];
}
