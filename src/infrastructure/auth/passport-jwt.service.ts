import { JwtService } from '@Application/common/interfaces/jwt.service';
import { Injectable } from '@nestjs/common';
import { JwtService as NestJwtService } from '@nestjs/jwt';

@Injectable()
export class PassportJwtService implements JwtService {
  constructor(private readonly nestJwtService: NestJwtService) {}

  generateToken(userId: number, mobilePhone: string, name: string): string {
    const payload = {
      username: mobilePhone,
      sub: userId,
      name,
    };
    return this.nestJwtService.sign(payload);
  }
}
