import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/types/auth-user.type';
import { QueryProjectDto } from './dto/query-project.dto';

@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  async create(@Body() dto: CreateProjectDto, @CurrentUser() user: AuthUser) {
    const result = await this.projectsService.create(dto, user.id);
    return { message: 'Project created', data: result };
  }

  @Get()
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(
    @CurrentUser() user: AuthUser,
    @Query() query: QueryProjectDto,
  ) {
    const result = await this.projectsService.findAll(
      user.id,
      user.role,
      query,
    );
    return { message: 'Projects fetched', ...result };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    const result = await this.projectsService.findOne(+id, user.id, user.role);
    return { message: 'Project detail', data: result };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @CurrentUser() user: AuthUser,
  ) {
    const result = await this.projectsService.update(
      +id,
      dto,
      user.id,
      user.role,
    );
    return { message: 'Project updated', data: result };
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    const result = await this.projectsService.remove(+id, user.id, user.role);
    return { message: 'Project deleted', data: result };
  }
}
