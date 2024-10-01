import { IsDate, IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SignupDto {
  @IsDate()
  @IsNotEmpty()
  birthdate: Date;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
