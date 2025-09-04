import { BaseEntity } from "src/baseEntity/base.entity";
import { UserEntity } from "src/user/user.entity";
import { Column, Entity, OneToMany, ManyToOne } from "typeorm";

export enum DeviceStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  MAINTENANCE = 'MAINTENANCE'
}

export enum DeviceType {
  TABLET = 'TABLET',
  PHONE = 'PHONE',
  LAPTOP = 'LAPTOP'
}

@Entity()
export class DeviceEntity extends BaseEntity {
  @Column({ unique: true })
  appId: string;

  @Column({ unique: true })
  serialNumber: string;

  @Column()
  brand: string;

  @Column()
  model: string;

  @Column({ type: 'enum', enum: DeviceType, default: DeviceType.TABLET })
  deviceType: DeviceType;

  @Column({ type: 'enum', enum: DeviceStatus, default: DeviceStatus.ACTIVE })
  status: DeviceStatus;

  @Column({ nullable: true })
  androidVersion: string;

  @Column({ nullable: true })
  appVersion: string;

  @Column({ nullable: true })
  lastSyncAt: Date;

  @Column({ nullable: true })
  lastOnlineAt: Date;

  @Column({ nullable: true })
  serverHost: string;

  @Column({ nullable: true })
  serverPort: number;

  @Column({ nullable: true })
  securityKey: string;

  @Column({ nullable: true })
  region: string;

  @Column({ nullable: true })
  assignedToUserId?: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  // Relations
  @OneToMany(() => UserEntity, (user) => user.device)
  users: UserEntity[];

  @ManyToOne(() => UserEntity, { nullable: true })
  assignedTo: UserEntity;
}
