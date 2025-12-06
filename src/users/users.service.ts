import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  async getById(userId: number) {
    return this.prismaService.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateProfile(userId: number, dto: UpdateUserDto) {
    const { email, username } = dto;

    if (email) {
      const byEmail = await this.prismaService.user.findUnique({
        where: { email },
      });
      if (byEmail && byEmail.id !== userId) {
        throw new BadRequestException({ email: 'Email already in use' });
      }
    }

    if (username) {
      const byUsername = await this.prismaService.user.findUnique({
        where: { username },
      });
      if (byUsername && byUsername.id !== userId) {
        throw new BadRequestException({ username: 'Username already in use' });
      }
    }

    const updated = await this.prismaService.user.update({
      where: { id: userId },
      data: dto,
      select: {
        id: true,
        email: true,
        username: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      message: 'Profile updated successfully',
      user: updated,
    };
  }
}
