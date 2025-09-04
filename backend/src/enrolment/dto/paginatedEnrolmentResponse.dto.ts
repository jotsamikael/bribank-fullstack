import { ApiProperty } from '@nestjs/swagger';

export class EnrolmentResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'John' })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  lastName: string;

  @ApiProperty({ example: 'FEMALE' })
  gender: 'MALE' | 'FEMALE' | 'OTHER';

  @ApiProperty({ example: '+2374567890' })
  phone: string;

  @ApiProperty({ example: 'PUI94531752178' })
  uniqueIdentifierNumber: string;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  dateOfBirth: Date;

  @ApiProperty({ example: 'Logbaba 2 Poteau' })
  residentialAddress: string;


  @ApiProperty({ example: 'FEMALE' })
  governmentIdType: 'NATIONAL_ID' | 'PASSPORT' | 'RECEIPT';

  @ApiProperty({ example: '' })
  deviceId: string;

  @ApiProperty({ example: '' })
  localId: string;

  @ApiProperty({ example: 'https://example.com/selfieUrl.jpg' })
  selfieUrl: string;

  @ApiProperty({ example: 'https://example.com/idFrontUrl.jpg' })
  idFrontUrl: string;

  @ApiProperty({ example: 'https://example.com/idBackUrl.jpg' })
  idBackUrl: string;

  @ApiProperty({ example: 'https://example.com/signedContractUrl.jpg' })
  signedContractUrl: string;

  @ApiProperty({ example: 'PENDING_VERIFICATION' })
  status: 'VERIFIED' | 'REJECTED' | 'APPROVED' | 'PENDING' | 'SYNCED' | 'PENDING_VERIFICATION'


  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;
}




export class PaginatedEnrolmentResponseDto {
  @ApiProperty({ type: [EnrolmentResponseDto] })
  data: EnrolmentResponseDto[];

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 10 })
  totalPages: number;
}