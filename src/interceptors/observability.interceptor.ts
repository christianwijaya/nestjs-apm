import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';
import { APMUtils } from '../utils/apm.utils';

@Injectable()
export class APMInterceptor implements NestInterceptor {
  private readonly logger = new Logger(APMInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const method = request.method;
    const url = request.url;
    const userAgent = request.get('user-agent') || '';
    const ip = request.ip;

    // Add APM context for this request
    APMUtils.addLabels({
      http_method: method,
      http_url: url,
      user_agent: userAgent,
      client_ip: ip || 'unknown',
    });

    this.logger.log(`${method} ${url} - Started`, {
      method,
      url,
      userAgent,
      ip,
      timestamp: new Date().toISOString(),
    });

    return next.handle().pipe(
      tap((data) => {
        const duration = Date.now() - startTime;
        const statusCode = response.statusCode;

        // Add APM labels for successful request
        APMUtils.addLabels({
          http_status_code: statusCode,
          http_response_duration_ms: duration,
          http_response_size_bytes: JSON.stringify(data).length,
        });

        // Log successful request
        this.logger.log(`${method} ${url} - ${statusCode} - ${duration}ms`, {
          method,
          url,
          statusCode,
          duration,
          responseSize: JSON.stringify(data).length,
          timestamp: new Date().toISOString(),
        });
      }),
      catchError((error: Error) => {
        const duration = Date.now() - startTime;
        const statusCode = response.statusCode || 500;

        // Capture error in APM
        APMUtils.addLabels({
          http_status_code: statusCode,
          http_response_duration_ms: duration,
          error_type: error.constructor.name,
        });
        APMUtils.captureError(error);

        // Log error
        this.logger.error(
          `${method} ${url} - ${statusCode} - ${duration}ms - ERROR: ${error.message}`,
          {
            method,
            url,
            statusCode,
            duration,
            error: error.message,
            errorStack: error.stack,
            timestamp: new Date().toISOString(),
          },
        );

        throw error;
      }),
    );
  }
}
