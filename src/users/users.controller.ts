import { Controller, Patch, Body, UseGuards, Req, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@Req() req) {
    const userId = req.user.id;
    const user = await this.usersService.getById(userId);
    return { message: 'User fetched successfully', user };
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateMe(@Req() req, @Body() dto: UpdateUserDto) {
    const userId = req.user.id;
    const updated = await this.usersService.updateProfile(userId, dto);
    return updated;
  }
}
