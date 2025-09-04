import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsNumber, IsUrl } from 'class-validator';
import { DeviceType, DeviceStatus } from '../../entities/device.entity';

export class CreateDeviceDto {
  @ApiProperty({
    description: 'App ID for the device',
    example: 'AID:19129336da3479c3',
    minLength: 10,
    maxLength: 50,
  })
  @IsNotEmpty()
  @IsString()
  appId: string;

  @ApiProperty({
    description: 'Device serial number',
    example: '356528094032141',
    minLength: 10,
    maxLength: 50,
  })
  @IsNotEmpty()
  @IsString()
  serialNumber: string;

  @ApiProperty({
    description: 'Device brand',
    example: 'Samsung',
    minLength: 2,
    maxLength: 50,
  })
  @IsNotEmpty()
  @IsString()
  brand: string;

  @ApiProperty({
    description: 'Device model',
    example: 'Galaxy Tab A',
    minLength: 2,
    maxLength: 50,
  })
  @IsNotEmpty()
  @IsString()
  model: string;

  @ApiProperty({
    description: 'Type of device',
    enum: DeviceType,
    example: DeviceType.TABLET,
  })
  @IsOptional()
  @IsEnum(DeviceType)
  deviceType?: DeviceType;

  @ApiProperty({
    description: 'Device status',
    enum: DeviceStatus,
    example: DeviceStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(DeviceStatus)
  status?: DeviceStatus;

  @ApiProperty({
    description: 'Android version',
    example: '13.0',
    required: false,
  })
  @IsOptional()
  @IsString()
  androidVersion?: string;

  @ApiProperty({
    description: 'App version',
    example: '1.0.0',
    required: false,
  })
  @IsOptional()
  @IsString()
  appVersion?: string;

  @ApiProperty({
    description: 'Server host for remote configuration',
    example: 'api.bank.com',
    required: false,
  })
  @IsOptional()
  @IsString()
  serverHost?: string;

  @ApiProperty({
    description: 'Server port for remote configuration',
    example: 443,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  serverPort?: number;

  @ApiProperty({
    description: 'Security key for device authentication',
    example: 'sk_live_1234567890abcdef',
    required: false,
  })
  @IsOptional()
  @IsString()
  securityKey?: string;

  @ApiProperty({
    description: 'Region where device is deployed',
    example: 'North Region',
    required: false,
  })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiProperty({
    description: 'User ID assigned to this device',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  assignedToUserId?: number;

  @ApiProperty({
    description: 'Additional notes about the device',
    example: 'Deployed in rural area for client enrollment',
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
