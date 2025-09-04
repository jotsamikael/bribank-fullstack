import { IsString, IsEmail, IsNotEmpty, IsEnum, IsDateString, IsOptional, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class EnrolmentDataDto {
  @ApiProperty({
    description: 'First name',
    type: String,
    example: 'John'
  })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({
    description: 'Last name',
    type: String,
    example: 'Doe'
  })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({
    description: 'Gender',
    type: String,
    example: 'MALE'
  })
  @IsEnum(['MALE', 'FEMALE', 'OTHER'])
  gender: string;

  @ApiProperty({
    description: 'Phone number',
    type: String,
    example: '+256789012345'
  })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({
    description: 'Unique identifier number',
    type: String,
    example: '1234567890'
  })
  @IsString()
  @IsNotEmpty()
  uniqueIdentifierNumber: string;

  @ApiProperty({
    description: 'Date of birth',
    type: String,
    example: '1990-01-01'
  })
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({
    description: 'Residential address',
    type: String,
    example: '123 Main St, Anytown, USA'
  })
  @IsString()
  @IsNotEmpty()
  residentialAddress: string;

  @ApiProperty({
    description: 'Government ID type',
    type: String,
    example: 'NATIONAL_ID'
  })
  @IsEnum(['NATIONAL_ID', 'PASSPORT', 'DRIVERS_LICENSE', 'VOTERS_CARD'])
  governmentIdType: string;

  @ApiProperty({
    description: 'Selfie image file',
    type: 'string',
    format: 'binary'
  })
  @IsNotEmpty()
  selfie: Express.Multer.File;

  @ApiProperty({
    description: 'ID document front image file',
    type: 'string',
    format: 'binary'
  })
  @IsNotEmpty()
  idDocRecto: Express.Multer.File;

  @ApiProperty({
    description: 'ID document back image file',
    type: 'string',
    format: 'binary'
  })
  @IsNotEmpty()
  idDocVerso: Express.Multer.File;

  @ApiProperty({
    description: 'Signed document file',
    type: 'string',
    format: 'binary'
  })
  @IsNotEmpty()
  signedDoc: Express.Multer.File;

  @IsDateString()
  createdAt: string;

 
}

export class SyncEnrolmentRequestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EnrolmentDataDto)
  enrolments: EnrolmentDataDto[];
}