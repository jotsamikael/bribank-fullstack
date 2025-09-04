import { BadRequestException, Body, Controller, Get, Param, ParseIntPipe, Post, Query, UploadedFile, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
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
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { UploadFileDto } from 'src/file-upload/dto/upload-file.dto';
import { PaginatedResponse } from 'src/common/interfaces/paginated-reponse.interfaces';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiConsumes, ApiQuery } from '@nestjs/swagger';
import { RegisterResponseDto, LoginResponseDto, VerifyPhoneResponseDto, RefreshTokenResponseDto, UploadVerificationResponseDto } from './dto/auth-response.dto';
import { UploadVerificationDto } from './dto/upload-verification.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService,
  ) {}

 


  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({ 
    status: 200, 
    description: 'Login successful',
    type: LoginResponseDto
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

 

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get current user information' })
  @ApiResponse({ status: 200, description: 'Current user information' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getCurrentUser(@CurrentUser() user: UserEntity) {
    // Load the role relation to ensure it's available
    const userWithRole = await this.authService.getUserById(user.id);
    return {
      id: userWithRole.id,
      email: userWithRole.email,
      firstName: userWithRole.firstName,
      lastName: userWithRole.lastName,
      role: userWithRole.role
    };
  }


  @ApiQuery({
    name: 'limit',
    type: Number,
    description: 'Number of items per page',
    required: false
  })
  @ApiQuery({
    name: 'search',
    type: String,
    description: 'Search query',
    required: false
  })
  @ApiOperation({ summary: 'Get unverified user accounts (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of unverified users' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async unVerifiedUserAccounts(@Query() query :FindUserQueryDto): Promise<PaginatedResponse<Partial<UserEntity>>>{
    return this.authService.getUnVerifiedUser(query);
  }


  

  @Post('refresh-token')
  @ApiOperation({ summary: 'Refresh access token' })
  
  @ApiResponse({ 
    status: 200, 
    description: 'Token refreshed successfully',
    type: RefreshTokenResponseDto
  })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }
}
