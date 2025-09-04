import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsBoolean, IsEnum, IsInt, IsISO8601, IsOptional, IsString, MaxLength } from "class-validator";
import { PaginationQueryDto } from "src/common/dto/pagination-query.dto";
import { EnrolmentStatus, Gender, GovernmentIdType } from "../entities/enrolment.entity";

export class FindEnrolmentsQueryDto extends PaginationQueryDto {


  @ApiProperty({
    description: 'Filter users by unique identifier number',
    required: false,
    example: 'PUI12345678901'
  })
  @IsOptional()
  @IsString()
  uniqueIdentifierNumber?: string;

  @ApiProperty({
    description: 'Filter users by date of birth',
    required: false,
    example: '1990-01-01'
  })
  @IsOptional()
  @IsString()
  @IsISO8601()
  dateOfBirth?: string;

  @ApiProperty({
    description: 'Filter users by status',
    required: false,
    enum: EnrolmentStatus,
    example: EnrolmentStatus.PENDING_VERIFICATION
  })
  @IsOptional()
  @IsEnum(EnrolmentStatus)
  status?: EnrolmentStatus;

  @ApiProperty({
    description: 'Filter users by government id type',
    required: false,
    enum: GovernmentIdType,
    example: GovernmentIdType.NATIONAL_ID
  })
  @IsOptional()
  @IsEnum(GovernmentIdType)
  governmentIdType?: GovernmentIdType;

  @ApiProperty({
    description: 'Filter users by gender',
    required: false,
    enum: Gender,
    example: Gender.MALE

  })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({
    description: 'Filter users by phone number',
    required: false,
    example: '+237692345678'
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({
    description: 'Filter by delivery date (ISO 8601)',
    example: '2024-01-01T00:00:00Z',
    required: false
  })
  @IsOptional()
  @IsISO8601()
  createdDate?: string;

  @ApiProperty({
    description: 'Sort order (field:direction)',
    example: 'createdAt:desc',
    enum: ['createdAt:asc', 'createdAt:desc', 'deliveryDate:asc', 'deliveryDate:desc', 'pricePerKg:asc', 'pricePerKg:desc'],
    required: false
  })
  @IsOptional()
  @IsString()
  orderBy?: string;
}