import { BaseEntity } from 'src/baseEntity/base.entity';
import { DeviceEntity } from 'src/device/entities/device.entity';
import { EnrolmentVerificationAuditEntity } from 'src/enrolment-verification-audit/enrolment-verification-audit.entity';
import { EnrolmentEntity } from 'src/enrolment/entities/enrolment.entity';
import { UserRoleEntity } from 'src/role/userRole.entity';
import { UploadedFileEntity } from 'src/uploaded-file/uploaded-file.entity';
import { UserActivationEntity } from 'src/user-activation/user-activation.entity';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
} from 'typeorm';

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  OPERATOR = 'OPERATOR',
}

/*
 *jotsamikael
 *Represents a platform user (either sender or traveler).
 *Stores identity, contact info, and role, and is linked to all activity such as announcements, travels, reviews, and transactions.
 */
@Entity()
export class UserEntity extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  phone: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column()
  username: string;

  @Column({ nullable: true })
  profilePictureUrl: string;

  @Column()
  password: string; //hash password

  @Column()
  roleId: number;

  @Column({ nullable: true }) // Make deviceId optional for seeding
  deviceId?: number;

  @ManyToOne(() => UserRoleEntity, (userRoleEntity) => userRoleEntity.users)
  role: UserRoleEntity;

  @ManyToOne(() => DeviceEntity, (deviceEntity) => deviceEntity.users)
  device: DeviceEntity;

 @OneToMany(() => EnrolmentEntity, (enrolemnt) => enrolemnt.user)
  enrolments: EnrolmentEntity[];

  @OneToMany(() => UserActivationEntity, (activation) => activation.user)
  activations: UserActivationEntity[];

  @OneToMany(() => UploadedFileEntity, (file) => file.user)
  files: UploadedFileEntity[];

  

 // If this user is an admin, actions they’ve taken
  @OneToMany(() => EnrolmentVerificationAuditEntity, (log) => log.verifiedBy)
  verificationActions: EnrolmentVerificationAuditEntity[];

  


}
