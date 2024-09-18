import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt'; // Importe le module bcrypt pour chiffrer les mots de passe des utilisateurs de l'API REST

@Injectable()
export class AuthService {
  async hash(pwd: string): Promise<string> {
    return bcrypt.hash(pwd, 15);
  }

  async compare(pwd: string, hash: string): Promise<boolean> {
    return bcrypt.compare(pwd, hash);
  }

  isMajor(birthdate: Date): boolean {
    const age = this.calculateAge(birthdate);

    return age >= 18;
  }

  private calculateAge(birthdate: Date): number {
    const today = new Date();
    const birthDate = new Date(birthdate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  }
}
