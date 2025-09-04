import { ApiProperty } from '@nestjs/swagger';
import { DeviceType, DeviceStatus } from '../../entities/device.entity';

export class DeviceResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'AID:19129336da3479c3' })
  appId: string;

  @ApiProperty({ example: '356528094032141' })
  serialNumber: string;

  @ApiProperty({ example: 'Samsung' })
  brand: string;

  @ApiProperty({ example: 'Galaxy Tab A' })
  model: string;

  @ApiProperty({ enum: DeviceType, example: DeviceType.TABLET })
  deviceType: DeviceType;

  @ApiProperty({ enum: DeviceStatus, example: DeviceStatus.ACTIVE })
  status: DeviceStatus;

  @ApiProperty({ example: '13.0', required: false })
  androidVersion?: string;

  @ApiProperty({ example: '1.0.0', required: false })
  appVersion?: string;

  @ApiProperty({ example: '2024-01-15T10:30:00Z', required: false })
  lastSyncAt?: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00Z', required: false })
  lastOnlineAt?: Date;

  @ApiProperty({ example: 'api.bank.com', required: false })
  serverHost?: string;

  @ApiProperty({ example: 443, required: false })
  serverPort?: number;

  @ApiProperty({ example: 'North Region', required: false })
  region?: string;

  @ApiProperty({ example: 1, required: false })
  assignedToUserId?: number;

  @ApiProperty({ example: 'Deployed in rural area', required: false })
  notes?: string;

  @ApiProperty({ example: '2024-01-01T00:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  updatedAt: Date;
}

export class CreateDeviceResponseDto {
  @ApiProperty({ example: 'Device created successfully' })
  message: string;

  @ApiProperty({ type: DeviceResponseDto })
  device: DeviceResponseDto;
}

export class DeviceHealthResponseDto {
  @ApiProperty({ example: 1 })
  deviceId: number;

  @ApiProperty({ example: 'AID:19129336da3479c3' })
  appId: string;

  @ApiProperty({ example: true })
  isOnline: boolean;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  lastOnlineAt: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  lastSyncAt: Date;

  @ApiProperty({ example: '1.0.0' })
  appVersion: string;

  @ApiProperty({ example: '13.0' })
  androidVersion: string;
}
