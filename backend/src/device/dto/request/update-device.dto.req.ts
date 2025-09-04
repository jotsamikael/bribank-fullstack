import { PartialType } from '@nestjs/swagger';
import { CreateDeviceDto } from './create-device.dto.req';

export class UpdateDeviceDto extends PartialType(CreateDeviceDto) {}
