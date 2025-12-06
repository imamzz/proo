import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project, Role } from '@prisma/client';
import { parseDateDDMMYYYY } from '../common/utils/date';
import { QueryProjectDto } from './dto/query-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(dto: CreateProjectDto, ownerId: number): Promise<Project> {
    return this.prismaService.project.create({
      data: {
        ...dto,
        startDate: new Date(parseDateDDMMYYYY(dto.startDate)),
        endDate: new Date(parseDateDDMMYYYY(dto.endDate)),
        ownerId,
      },
    });
  }

  async findAll(userId: number, role: Role, query: QueryProjectDto) {
    const {
      search,
      status,
      sortBy = 'createdAt',
      sort = 'desc',
      page = 1,
      limit = 10,
    } = query;

    const safePage = Math.max(1, page);
    const safeLimit = Math.min(Math.max(1, limit), 100);

    const allowedSortFields = ['createdAt', 'title', 'status'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';

    const where: any = {};

    if (role !== Role.ADMIN) {
      where.ownerId = userId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    const [data, total] = await this.prismaService.$transaction([
      this.prismaService.project.findMany({
        where,
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
        orderBy: { [sortField]: sort },
      }),
      this.prismaService.project.count({ where }),
    ]);

    return {
      data,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
      hasNext: safePage * safeLimit < total,
      hasPrev: safePage > 1,
    };
  }

  async findOne(id: number, userId: number, role: Role): Promise<Project> {
    const project = await this.prismaService.project.findUnique({
      where: { id },
    });
    if (!project) throw new NotFoundException('Project not found');

    if (project.ownerId !== userId && role !== Role.ADMIN) {
      throw new ForbiddenException('You do not have permission');
    }

    return project;
  }

  async update(
    id: number,
    dto: UpdateProjectDto,
    userId: number,
    role: Role,
  ): Promise<Project> {
    await this.findOne(id, userId, role);

    const data: Partial<Project> = {};

    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.startDate !== undefined)
      data.startDate = new Date(parseDateDDMMYYYY(dto.startDate));
    if (dto.endDate !== undefined)
      data.endDate = new Date(parseDateDDMMYYYY(dto.endDate));

    return this.prismaService.project.update({
      where: { id },
      data,
    });
  }

  async remove(id: number, userId: number, role: Role): Promise<Project> {
    await this.findOne(id, userId, role);
    return this.prismaService.project.delete({ where: { id } });
  }
}
