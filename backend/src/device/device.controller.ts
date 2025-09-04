import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  Query, 
  UseGuards,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { DeviceService } from './device.service';
import { CreateDeviceDto } from './dto/request/create-device.dto.req';
import { UpdateDeviceDto } from './dto/request/update-device.dto.req';
import { 
  DeviceResponseDto, 
  CreateDeviceResponseDto, 
  DeviceHealthResponseDto 
} from './dto/response/device-response.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-guard';
import { Roles } from 'src/auth/decorators/role.decorators';
import { UserRole } from 'src/user/user.entity';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiParam } from '@nestjs/swagger';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { PaginatedResponse } from 'src/common/interfaces/paginated-reponse.interfaces';
import { DeviceStatus } from './entities/device.entity';

@ApiTags('devices')
@Controller('devices')
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.OPERATOR)
  @ApiOperation({ 
    summary: 'Create a new device',
    description: 'Register a new device for bank employee enrollment operations'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Device created successfully',
    type: CreateDeviceResponseDto
  })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  @ApiResponse({ status: 409, description: 'Device already exists' })
  async create(@Body() createDeviceDto: CreateDeviceDto): Promise<CreateDeviceResponseDto> {
    return this.deviceService.create(createDeviceDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.OPERATOR)
  @ApiOperation({ 
    summary: 'Get all devices',
    description: 'Retrieve paginated list of all devices'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Devices retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/DeviceResponseDto' }
        },
        meta: {
          type: 'object',
          properties: {
            currentPage: { type: 'number' },
            itemsPerPage: { type: 'number' },
            totalItems: { type: 'number' },
            totalPages: { type: 'number' },
            hasPreviousPage: { type: 'boolean' },
            hasNextPage: { type: 'boolean' }
          }
        }
      }
    }
  })
  async findAll(@Query() query: PaginationQueryDto): Promise<PaginatedResponse<DeviceResponseDto>> {
    return this.deviceService.findAll(query);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.OPERATOR)
  @ApiOperation({ 
    summary: 'Get device by ID',
    description: 'Retrieve a specific device by its ID'
  })
  @ApiParam({ name: 'id', description: 'Device ID', type: 'number' })
  @ApiResponse({ 
    status: 200, 
    description: 'Device retrieved successfully',
    type: DeviceResponseDto
  })
  @ApiResponse({ status: 404, description: 'Device not found' })
  async findOne(@Param('id') id: string): Promise<DeviceResponseDto> {
    return this.deviceService.findOne(+id);
  }

  @Get('app/:appId')
  @ApiOperation({ 
    summary: 'Get device by app ID',
    description: 'Retrieve a device by its app ID (for mobile app health checks)'
  })
  @ApiParam({ name: 'appId', description: 'Device app ID', type: 'string' })
  @ApiResponse({ 
    status: 200, 
    description: 'Device retrieved successfully',
    type: DeviceResponseDto
  })
  @ApiResponse({ status: 404, description: 'Device not found' })
  async findByAppId(@Param('appId') appId: string): Promise<DeviceResponseDto> {
    return this.deviceService.findByAppId(appId);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.OPERATOR)
  @ApiOperation({ 
    summary: 'Update device',
    description: 'Update device information and configuration'
  })
  @ApiParam({ name: 'id', description: 'Device ID', type: 'number' })
  @ApiResponse({ 
    status: 200, 
    description: 'Device updated successfully',
    type: DeviceResponseDto
  })
  @ApiResponse({ status: 404, description: 'Device not found' })
  @ApiResponse({ status: 409, description: 'Device conflict' })
  async update(
    @Param('id') id: string, 
    @Body() updateDeviceDto: UpdateDeviceDto
  ): Promise<DeviceResponseDto> {
    return this.deviceService.update(+id, updateDeviceDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ 
    summary: 'Delete device',
    description: 'Remove a device from the system (Admin only)'
  })
  @ApiParam({ name: 'id', description: 'Device ID', type: 'number' })
  @ApiResponse({ status: 200, description: 'Device deleted successfully' })
  @ApiResponse({ status: 404, description: 'Device not found' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.deviceService.remove(+id);
  }

  

  @Post(':id/assign/:userId')
  @Roles(UserRole.ADMIN, UserRole.OPERATOR)
  @ApiOperation({ 
    summary: 'Assign device to user',
    description: 'Assign a device to a specific bank employee'
  })
  @ApiParam({ name: 'id', description: 'Device ID', type: 'number' })
  @ApiParam({ name: 'userId', description: 'User ID to assign', type: 'number' })
  @ApiResponse({ 
    status: 200, 
    description: 'Device assigned successfully',
    type: DeviceResponseDto
  })
  @ApiResponse({ status: 404, description: 'Device or user not found' })
  async assignDevice(
    @Param('id') id: string,
    @Param('userId') userId: string
  ): Promise<DeviceResponseDto> {
    return this.deviceService.assignDevice(+id, +userId);
  }

  @Post(':id/unassign')
  @Roles(UserRole.ADMIN, UserRole.OPERATOR)
  @ApiOperation({ 
    summary: 'Unassign device',
    description: 'Remove device assignment from current user'
  })
  @ApiParam({ name: 'id', description: 'Device ID', type: 'number' })
  @ApiResponse({ 
    status: 200, 
    description: 'Device unassigned successfully',
    type: DeviceResponseDto
  })
  @ApiResponse({ status: 404, description: 'Device not found' })
  async unassignDevice(@Param('id') id: string): Promise<DeviceResponseDto> {
    return this.deviceService.unassignDevice(+id);
  }

  @Get('status/:status')
  @Roles(UserRole.ADMIN, UserRole.OPERATOR)
  @ApiOperation({ 
    summary: 'Get devices by status',
    description: 'Retrieve all devices with a specific status'
  })
  @ApiParam({ name: 'status', enum: DeviceStatus, description: 'Device status' })
  @ApiResponse({ 
    status: 200, 
    description: 'Devices retrieved successfully',
    type: [DeviceResponseDto]
  })
  async getDevicesByStatus(@Param('status') status: DeviceStatus): Promise<DeviceResponseDto[]> {
    return this.deviceService.getDevicesByStatus(status);
  }

  
}
