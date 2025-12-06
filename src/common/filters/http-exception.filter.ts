import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface NestErrorResponse {
  statusCode: number;
  message: string | string[] | Record<string, string>;
  error?: string;
}

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const status = exception.getStatus();
    const response = exception.getResponse();

    let errors: Record<string, string> = {};
    let message = 'Error';

    if (typeof response === 'object' && response !== null) {
      const body = response as NestErrorResponse;

      if (Array.isArray(body.message)) {
        errors = this.mapValidationErrors(body.message);
        message = 'Validation failed';
      } else if (
        body.message &&
        typeof body.message === 'object' &&
        !Array.isArray(body.message)
      ) {
        const dict = body.message as Record<string, string>;
        if (this.isStringRecord(dict)) {
          errors = dict;
          message = 'Validation failed';
        }
      } else if (typeof body.message === 'string') {
        message = body.message;
      } else if (this.isStringRecord(body)) {
        errors = body;
      }
    } else if (typeof response === 'string') {
      message = response;
    }

    return res.status(status).json({
      statusCode: status,
      message,
      errors,
      path: req.url,
      timestamp: new Date().toISOString(),
    });
  }

  private mapValidationErrors(messages: string[]) {
    const output: Record<string, string> = {};
    messages.forEach((msg) => {
      const field = msg.split(' ')[0];
      output[field] = msg;
    });
    return output;
  }

  private isStringRecord(obj: any): obj is Record<string, string> {
    if (typeof obj !== 'object' || obj === null) return false;
    return Object.values(obj).every((v) => typeof v === 'string');
  }
}
