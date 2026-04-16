import {
    Injectable,
    CanActivate,
    ExecutionContext,
    BadRequestException,
  } from '@nestjs/common';
  import { Reflector } from '@nestjs/core';
  import { ConfigService } from '@nestjs/config';
  
  export const ERROR_CODES = {
    TENANT_ID_MISSING: 'TENANT_ID_MISSING',
  } as const;
  
  @Injectable()
  export class TenantGuard implements CanActivate {
    constructor(
      private reflector: Reflector,
      private configService: ConfigService,
    ) {}
  
    canActivate(context: ExecutionContext): boolean {
      const request = context.switchToHttp().getRequest();
      const handler = context.getHandler();
  
      // Check if the route is excluded from the guard
      const isExcluded = this.reflector.get<boolean>(
        'hasExcludedTenantId',
        handler,
      );
      if (isExcluded) {
        return true;
      }
      // Check for metrics secret - if valid, skip tenant check
      const metricsSecret = this.configService.get<string>('METRICS_SECRET');
      const providedMetricsSecret = request.headers['x-metrics-secret'];
      if (metricsSecret && providedMetricsSecret === metricsSecret) {
        return true; // Valid metrics secret, skip tenant check
      }
  
      const tenantId = request.headers.tenantid;
  
      if (!tenantId) {
        throw new BadRequestException({
          code: ERROR_CODES.TENANT_ID_MISSING,
          message: 'tenantId In header is missing',
        });
      }
      request.tenantId = tenantId;
      return true;
    }
  }