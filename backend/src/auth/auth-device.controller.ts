import { BadRequestException, Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Query, ServiceUnavailableException, UploadedFile, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { VerifyPhoneDto } from './dto/verifyPhone.dto';
import { FindUserQueryDto } from './dto/FindUserQuery.dto';
import { VerifyUserAccountDto } from './dto/verifyUserAccount.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles-guard';
import { Roles } from './decorators/role.decorators';
import { UserRole } from 'src/user/user.entity';
import { CurrentUser } from './decorators/current-user.decorattor';
import { UserEntity } from 'src/user/user.entity';
import { UploadFileDto } from 'src/file-upload/dto/upload-file.dto';
import { PaginatedResponse } from 'src/common/interfaces/paginated-reponse.interfaces';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiConsumes, ApiQuery } from '@nestjs/swagger';
import { RegisterResponseDto, LoginResponseDto, VerifyPhoneResponseDto, RefreshTokenResponseDto, UploadVerificationResponseDto } from './dto/auth-response.dto';
import { UploadVerificationDto } from './dto/upload-verification.dto';

@ApiTags('device')
@Controller('auth-device')
export class AuthDeviceController {
  constructor(private authService: AuthService) {}

  // ... existing code ...

@Get('health')
@HttpCode(HttpStatus.OK)
@ApiOperation({ 
  summary: 'Server health check',
  description: 'Check server connectivity and basic status for mobile devices'
})
@ApiResponse({ 
  status: 200, 
  description: 'Server is healthy and responding',
  schema: {
    type: 'object',
    properties: {
      status: { type: 'string', example: 'ok' },
      timestamp: { type: 'string', example: '2024-01-15T10:30:00Z' },
      uptime: { type: 'number', example: 3600 },
      version: { type: 'string', example: '1.0.0' },
      environment: { type: 'string', example: 'production' }
    }
  }
})
@ApiResponse({ status: 503, description: 'Server is unhealthy' })
async checkHealth(): Promise<{
  status: string;
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
}> {
  const startTime = process.hrtime.bigint();
  
  try {
    // Basic health checks
    const healthStatus = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      version: process.env.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    };

    // Optional: Add database connectivity check
    // const dbStatus = await this.checkDatabaseHealth();
    // if (!dbStatus) {
    //   throw new ServiceUnavailableException('Database connection failed');
    // }

    return healthStatus;
  } catch (error) {
    throw new ServiceUnavailableException('Server health check failed');
  }
}



}