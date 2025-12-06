import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

@Catch(Prisma.PrismaClientValidationError, Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const status = 400;
    const errors = this.formatPrismaError(exception);

    return res.status(status).json({
      statusCode: status,
      message: 'Validation failed',
      errors,
      path: req.url,
      timestamp: new Date().toISOString(),
    });
  }

  private formatPrismaError(exception: any): Record<string, string> {
    if (exception instanceof Prisma.PrismaClientValidationError) {
      return this.extractValidationError(exception.message);
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return {
        prisma: exception.message,
      };
    }

    return { prisma: 'Database error' };
  }

  private extractValidationError(msg: string): Record<string, string> {
    const cleaned = msg.replace(/\s+/g, ' ').trim();

    const argMatch = cleaned.match(/argument `(\w+)`/);
    const field = argMatch ? argMatch[1] : 'prisma';

    const shortMessageMatch = cleaned.match(/Invalid value.*?Expected.*?\./);

    const short =
      shortMessageMatch?.[0] ??
      cleaned
        .replace('Invalid `this.prisma.project.create()` invocation', '')
        .trim();

    return {
      [field]: short,
    };
  }
}
