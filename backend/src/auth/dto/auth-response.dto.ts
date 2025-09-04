import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: '2025-08-14T11:07:54.432Z' })
  createdAt: Date;

  @ApiProperty({ example: 'admin@gohappygo.com' })
  email: string;

  @ApiProperty({ example: '+1234567890' })
  phone: string;

  @ApiProperty({ example: 'Admin' })
  firstName: string;

  @ApiProperty({ example: 'User' })
  lastName: string;

  @ApiProperty({ example: 'admin' })
  username: string;

  @ApiProperty({ example: null, required: false })
  profilePictureUrl: string | null;

  @ApiProperty({ 
    type: 'object',
    properties: {
      name: { type: 'string', example: 'Administrator' }
    }
  })
  role: {
    name: string;
  };
}

export class RegisterResponseDto {
  @ApiProperty()
  user: UserResponseDto;

  @ApiProperty({ example: 'User registered successfully. Please verify your phone number.' })
  message: string;
}

export class LoginResponseDto {
  @ApiProperty({ type: UserResponseDto })
  user: UserResponseDto;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  access_token: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  refresh_token: string;
}

export class VerifyPhoneResponseDto {
  @ApiProperty({ example: 'Phone number verified successfully' })
  message: string;

  @ApiProperty()
  user: UserResponseDto;
}

export class RefreshTokenResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  access_token: string;
} 


export class UploadedFileResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'selfie.jpg' })
  originalName: string;

  @ApiProperty({ example: 'https://cloudinary.com/selfie.jpg' })
  url: string;

  @ApiProperty({ example: 'SELFIE' })
  purpose: string;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  uploadedAt: Date;
}

export class UploadVerificationResponseDto {
  @ApiProperty({ example: 'Verification documents uploaded successfully' })
  message: string;

  @ApiProperty({ type: [UploadedFileResponseDto] })
  files: UploadedFileResponseDto[];
}