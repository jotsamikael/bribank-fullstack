import { ConflictException, Injectable, OnModuleInit, NotFoundException } from '@nestjs/common';
import { CreateDeviceDto } from './dto/request/create-device.dto.req';
import { UpdateDeviceDto } from './dto/request/update-device.dto.req';
import { DeviceEntity, DeviceStatus } from './entities/device.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceResponseDto, CreateDeviceResponseDto, DeviceHealthResponseDto } from './dto/response/device-response.dto';
import { PaginatedResponse } from 'src/common/interfaces/paginated-reponse.interfaces';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

@Injectable()
export class DeviceService implements OnModuleInit {
  constructor(
    @InjectRepository(DeviceEntity)
    private deviceRepository: Repository<DeviceEntity>,
  ) {}

  async onModuleInit() {
    //await this.seedDefaultDevice();
  }

  async create(createDeviceDto: CreateDeviceDto): Promise<CreateDeviceResponseDto> {
    // Check if device already exists
    const existingDevice = await this.deviceRepository.findOne({
      where: [
        { serialNumber: createDeviceDto.serialNumber },
        { appId: createDeviceDto.appId }
      ]
    });

    if (existingDevice) {
      throw new ConflictException(`Device with serial number '${createDeviceDto.serialNumber}' or app ID '${createDeviceDto.appId}' already exists`);
    }

    const newDevice = this.deviceRepository.create({
      ...createDeviceDto,
      status: createDeviceDto.status || DeviceStatus.ACTIVE
    });

    const savedDevice = await this.deviceRepository.save(newDevice);
    
    return {
      message: 'Device created successfully',
      device: this.mapToResponseDto(savedDevice)
    };
  }

  async findAll(query: PaginationQueryDto): Promise<PaginatedResponse<DeviceResponseDto>> {
    const { page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const [devices, totalItems] = await this.deviceRepository.findAndCount({
      relations: ['assignedTo'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      items: devices.map(device => this.mapToResponseDto(device)),
      meta: {
        currentPage: page,
        itemsPerPage: limit,
        totalItems,
        totalPages,
        hasPreviousPage: page > 1,
        hasNextPage: page < totalPages,
      },
    };
  }

  async findOne(id: number): Promise<DeviceResponseDto> {
    const device = await this.deviceRepository.findOne({
      where: { id },
      relations: ['assignedTo']
    });

    if (!device) {
      throw new NotFoundException(`Device with ID ${id} not found`);
    }

    return this.mapToResponseDto(device);
  }

  async findByAppId(appId: string): Promise<DeviceResponseDto> {
    const device = await this.deviceRepository.findOne({
      where: { appId },
      relations: ['assignedTo']
    });

    if (!device) {
      throw new NotFoundException(`Device with app ID ${appId} not found`);
    }

    return this.mapToResponseDto(device);
  }

  async update(id: number, updateDeviceDto: UpdateDeviceDto): Promise<DeviceResponseDto> {
    const device = await this.deviceRepository.findOne({ where: { id } });
    
    if (!device) {
      throw new NotFoundException(`Device with ID ${id} not found`);
    }

    // Check for conflicts if updating unique fields
    if (updateDeviceDto.serialNumber && updateDeviceDto.serialNumber !== device.serialNumber) {
      const existingDevice = await this.deviceRepository.findOne({
        where: { serialNumber: updateDeviceDto.serialNumber }
      });
      if (existingDevice) {
        throw new ConflictException(`Device with serial number '${updateDeviceDto.serialNumber}' already exists`);
      }
    }

    if (updateDeviceDto.appId && updateDeviceDto.appId !== device.appId) {
      const existingDevice = await this.deviceRepository.findOne({
        where: { appId: updateDeviceDto.appId }
      });
      if (existingDevice) {
        throw new ConflictException(`Device with app ID '${updateDeviceDto.appId}' already exists`);
      }
    }

    Object.assign(device, updateDeviceDto);
    const updatedDevice = await this.deviceRepository.save(device);

    return this.mapToResponseDto(updatedDevice);
  }

  async remove(id: number): Promise<void> {
    const device = await this.deviceRepository.findOne({ where: { id } });
    
    if (!device) {
      throw new NotFoundException(`Device with ID ${id} not found`);
    }

    await this.deviceRepository.remove(device);
  }

  async updateDeviceHealth(appId: string, healthData: {
    isOnline: boolean;
    appVersion?: string;
    androidVersion?: string;
  }): Promise<DeviceHealthResponseDto> {
    const device = await this.deviceRepository.findOne({ where: { appId } });
    
    if (!device) {
      throw new NotFoundException(`Device with app ID ${appId} not found`);
    }

    device.lastOnlineAt = new Date();
    if (healthData.isOnline) {
      device.lastSyncAt = new Date();
    }
    if (healthData.appVersion) {
      device.appVersion = healthData.appVersion;
    }
    if (healthData.androidVersion) {
      device.androidVersion = healthData.androidVersion;
    }

    const updatedDevice = await this.deviceRepository.save(device);

    return {
      deviceId: updatedDevice.id,
      appId: updatedDevice.appId,
      isOnline: healthData.isOnline,
      lastOnlineAt: updatedDevice.lastOnlineAt,
      lastSyncAt: updatedDevice.lastSyncAt,
      appVersion: updatedDevice.appVersion,
      androidVersion: updatedDevice.androidVersion
    };
  }

  async assignDevice(deviceId: number, userId: number): Promise<DeviceResponseDto> {
    const device = await this.deviceRepository.findOne({ where: { id: deviceId } });
    
    if (!device) {
      throw new NotFoundException(`Device with ID ${deviceId} not found`);
    }

    device.assignedToUserId = userId;
    const updatedDevice = await this.deviceRepository.save(device);

    return this.mapToResponseDto(updatedDevice);
  }

  async unassignDevice(deviceId: number): Promise<DeviceResponseDto> {
    const device = await this.deviceRepository.findOne({ where: { id: deviceId } });
    
    if (!device) {
      throw new NotFoundException(`Device with ID ${deviceId} not found`);
    }

    device.assignedToUserId = undefined; // Use undefined instead of null
    const updatedDevice = await this.deviceRepository.save(device);

    return this.mapToResponseDto(updatedDevice);
  }

  async getDevicesByStatus(status: DeviceStatus): Promise<DeviceResponseDto[]> {
    const devices = await this.deviceRepository.find({
      where: { status },
      relations: ['assignedTo'],
      order: { createdAt: 'DESC' }
    });

    return devices.map(device => this.mapToResponseDto(device));
  }

 

  private mapToResponseDto(device: DeviceEntity): DeviceResponseDto {
    return {
      id: device.id,
      appId: device.appId,
      serialNumber: device.serialNumber,
      brand: device.brand,
      model: device.model,
      deviceType: device.deviceType,
      status: device.status,
      androidVersion: device.androidVersion,
      appVersion: device.appVersion,
      lastSyncAt: device.lastSyncAt,
      lastOnlineAt: device.lastOnlineAt,
      serverHost: device.serverHost,
      serverPort: device.serverPort,
      region: device.region,
      assignedToUserId: device.assignedToUserId,
      notes: device.notes,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt
    };
  }

  private async seedDefaultDevice(): Promise<void> {
    const appId = 'AID:19129336da347836';
    const serialNumber = '566528094032141';
    const brand = 'Samsung';
    const model = 'Galaxy Tab A';

    try {
      const existingDevice = await this.deviceRepository.findOne({
        where: { serialNumber }
      });

      if (existingDevice) {
        console.log(`🟡 Device with serial number '${serialNumber}' already exists`);
        return;
      }

      const device = this.deviceRepository.create({
        appId,
        serialNumber,
        model,
        brand,
        deviceType: 'TABLET' as any,
        status: DeviceStatus.ACTIVE,
        region: 'Default Region',
        notes: 'Default device for testing'
      });

      await this.deviceRepository.save(device);
      console.log(`🟡 Device with SN '${device.serialNumber}' created successfully`);
   
    } catch (error) {
      console.error(`🔴 Failed to seed device:`, error.message);
    }
  }
}