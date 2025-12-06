import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SignupDto } from './dto/signup.dto';
import { User } from '@prisma/client';
import { SanitizedUser } from './types/sanitized-user.type';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private sanitizeUser(user: User): SanitizedUser {
    const { password, ...rest } = user;
    return rest;
  }

  async signup(dto: SignupDto): Promise<SanitizedUser> {
    const { email, username, password } = dto;

    const existsEmail = await this.prismaService.user.findUnique({
      where: { email },
    });
    if (existsEmail) {
      throw new BadRequestException('Email already exists');
    }

    const existsUsername = await this.prismaService.user.findUnique({
      where: { username },
    });
    if (existsUsername) {
      throw new BadRequestException('Username already exists');
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await this.prismaService.user.create({
      data: { email, username, password: hashed },
    });

    return this.sanitizeUser(user);
  }

  async login(email: string, password: string) {
    const user = await this.prismaService.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwt.signAsync(payload);

    return {
      user: this.sanitizeUser(user),
      accessToken,
    };
  }
}
