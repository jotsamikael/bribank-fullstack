import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsBoolean, IsNotEmpty, IsIn, IsOptional, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { Gender, GovernmentIdType } from '../entities/enrolment.entity';

export enum SyncFailureReason {
  // System/Network errors (can be retried)
  NETWORK_ERROR = 'NETWORK_ERROR',
  FILE_UPLOAD_FAILED = 'FILE_UPLOAD_FAILED',
  SERVER_ERROR = 'SERVER_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  
  // Data validation errors (cannot be retried)
  DUPLICATE_PHONE = 'DUPLICATE_PHONE',
  DUPLICATE_UIN = 'DUPLICATE_UIN',
  INVALID_DATA = 'INVALID_DATA',
  MISSING_REQUIRED_FIELDS = 'MISSING_REQUIRED_FIELDS',
  
  // Authentication errors (can be retried after login)
  UNAUTHORIZED = 'UNAUTHORIZED',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED'
}

export class EnrolmentDataDto {
  @ApiProperty({ example: 123 })
  @IsNumber()
  localId: number;

  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ enum: Gender, example: Gender.MALE })
  @IsString()
  @IsIn(['MALE', 'FEMALE', 'OTHER'])
  gender: string;

  @ApiProperty({ example: '+256789012345' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: '1234567890' })
  @IsString()
  @IsNotEmpty()
  uniqueIdentifierNumber: string;

  @ApiProperty({ example: '1990-01-01' })
  @IsString()
  dateOfBirth: string;

  @ApiProperty({ example: '123 Main St, Anytown, Uganda' })
  @IsString()
  @IsNotEmpty()
  residentialAddress: string;

  @ApiProperty({ enum: GovernmentIdType, example: GovernmentIdType.NATIONAL_ID })
  @IsString()
  @IsIn(['NATIONAL_ID', 'PASSPORT', 'RECEIPT'])
  governmentIdType: string;

  @ApiProperty({ example: '' })
  @IsString()
  deviceId: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  hasSelfie: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  hasIdFront: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  hasIdBack: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  hasSignedContract: boolean;
}

export class FileUrlsDto {
  @ApiProperty({ example: 'https://res.cloudinary.com/...', required: false })
  @IsOptional()
  @IsString()
  selfie?: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/...', required: false })
  @IsOptional()
  @IsString()
  idFront?: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/...', required: false })
  @IsOptional()
  @IsString()
  idBack?: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/...', required: false })
  @IsOptional()
  @IsString()
  signedContract?: string;
}

export class EnrolmentSyncResultDto {
  @ApiProperty({ example: 123 })
  @IsNumber()
  localId: number;

  @ApiProperty({ example: 'uuid-here', required: false })
  @IsOptional()
  @IsString()
  serverId?: string;

  @ApiProperty({ enum: ['SYNCED', 'FAILED'], example: 'SYNCED' })
  @IsString()
  @IsIn(['SYNCED', 'FAILED'])
  status: string;

  @ApiProperty({ example: 'Enrolment synced successfully' })
  @IsString()
  message: string;

  @ApiProperty({ enum: SyncFailureReason, required: false })
  @IsOptional()
  @IsEnum(SyncFailureReason)
  failureReason?: SyncFailureReason;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  canRetry?: boolean;

  @ApiProperty({ type: FileUrlsDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => FileUrlsDto)
  fileUrls?: FileUrlsDto;
}

export class SyncDataDto {
  @ApiProperty({ example: 5 })
  @IsNumber()
  syncedCount: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  failedCount: number;

  @ApiProperty({ type: [EnrolmentSyncResultDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EnrolmentSyncResultDto)
  results: EnrolmentSyncResultDto[];
}

export class BatchSyncResponseDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  success: boolean;

  @ApiProperty({ example: 'Batch sync completed successfully' })
  @IsString()
  message: string;

  @ApiProperty({ type: SyncDataDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => SyncDataDto)
  data?: SyncDataDto;
}
