import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  UseGuards,
  ParseIntPipe,
  BadRequestException,
  UploadedFiles,
  UseInterceptors,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe
} from '@nestjs/common';
import { EnrolmentService } from './enrolment.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-guard';
import { Roles } from 'src/auth/decorators/role.decorators';
import { UserRole } from 'src/user/user.entity';
import { CurrentUser } from 'src/auth/decorators/current-user.decorattor';
import { UserEntity } from 'src/user/user.entity';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { BatchSyncResponseDto } from './dto/batch-sync.dto';
import { VerifyUserAccountDto } from 'src/auth/dto/verifyUserAccount.dto';
import { VerifyEnrolementResponseDto } from './dto/verifyEnrolementResponse.dto';
import { VerifyEnrolmentDto } from './dto/VerifyEnrolmentDto';
import { PaginatedEnrolmentResponseDto } from './dto/paginatedEnrolmentResponse.dto';
import { FindEnrolmentsQueryDto } from './dto/findEnrolmentsQuery.dto';

@ApiTags('enrolments')
@Controller('enrolments')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class EnrolmentController {
  constructor(private readonly enrolmentService: EnrolmentService) {}


 @Post("/batch-sync")
 @Roles(UserRole.ADMIN, UserRole.OPERATOR)
 @UseInterceptors(
  FileFieldsInterceptor([
    { name: 'selfieFiles', maxCount: 50 },
    { name: 'idFrontFiles', maxCount: 50 },
    { name: 'idBackFiles', maxCount: 50 },
    { name: 'signedContractFiles', maxCount: 50 }
  ])
)
@ApiOperation({ 
  summary: 'Sync multiple enrolments with files',
  description: 'Sync multiple pending enrolments with files from Android devices'
})
@ApiConsumes('multipart/form-data')
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      enrolmentsData: {
        type: 'string',
        description: 'JSON array of enrollment data',
        example: '[{"localId":123,"firstName":"John","lastName":"Doe",...}]'
      },
      selfieFiles: {
        type: 'array',
        items: { type: 'string', format: 'binary' },
        description: 'Selfie files for enrolments'
      },
      idFrontFiles: {
        type: 'array',
        items: { type: 'string', format: 'binary' },
        description: 'ID front files for enrolments'
      },
      idBackFiles: {
        type: 'array',
        items: { type: 'string', format: 'binary' },
        description: 'ID back files for enrolments'
      },
      signedContractFiles: {
        type: 'array',
        items: { type: 'string', format: 'binary' },
        description: 'Signed contract files for enrolments'
      }
    },
    required: ['enrolmentsData']
  }
})
@ApiResponse({ 
  status: 200, 
  description: 'Enrolments synced successfully',
  type: BatchSyncResponseDto
})
@ApiResponse({ status: 400, description: 'Bad request - validation failed' })
async batchSync(
  @UploadedFiles(
    new ParseFilePipe({
      validators: [
       // new MaxFileSizeValidator({ maxSize: 200 * 1024 * 1024 }), // Increased to 200MB
       // new FileTypeValidator({ fileType: /(jpg|jpeg|png|pdf)$/ })
      ],
      fileIsRequired: false
    })
  ) files: {
    selfieFiles?: Express.Multer.File[];
    idFrontFiles?: Express.Multer.File[];
    idBackFiles?: Express.Multer.File[];
    signedContractFiles?: Express.Multer.File[];
  },
  @Body('enrolmentsData') enrolmentsData: string,
  @CurrentUser() user: UserEntity
): Promise<BatchSyncResponseDto> {
  return this.enrolmentService.batchSync(files, enrolmentsData, user);
}



// Single GET endpoint that handles all filtering scenarios

  @Get('')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN || UserRole.OPERATOR)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get all enrolments',
    description: 'Retrieve all enrolments. Admin can access all enrolments'
  })
  @ApiResponse({
    status: 200,
    description: 'Users fetched successfully',
    type: [PaginatedEnrolmentResponseDto] // Array of users
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin or operator access required' })
  getAllEnrolments(@Query() query: FindEnrolmentsQueryDto,@CurrentUser() user: any) {
    return this.enrolmentService.getAll(query);
  }




 @Post('verify-user/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Verify user account (Admin only)' })
  @ApiBody({
    description: 'Verify user account',
    type: VerifyEnrolmentDto,
  })
  @ApiResponse({ status: 200, description: 'User verified successfully', type: VerifyEnrolementResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async verifyUserAccount(@Param('id', ParseIntPipe) idUser: number, @CurrentUser() admin: UserEntity,@Body() verifyEnrolmentDto: VerifyEnrolmentDto){
    return this.enrolmentService.verifyEnrolment(idUser, verifyEnrolmentDto, admin);
  }



  




}
