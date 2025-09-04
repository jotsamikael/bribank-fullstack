import { BaseEntity } from "src/baseEntity/base.entity";
import { EnrolmentVerificationAuditEntity } from "src/enrolment-verification-audit/enrolment-verification-audit.entity";
import { EnrolmentVerificationAuditModule } from "src/enrolment-verification-audit/enrolment-verification-audit.module";
import { UserEntity } from "src/user/user.entity";
import { Entity, ManyToOne, Column, CreateDateColumn, Index, UpdateDateColumn, JoinColumn, OneToMany } from "typeorm";


export enum EnrolmentStatus {
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  REJECTED = 'REJECTED',
  APPROVED = 'APPROVED',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

export enum GovernmentIdType {
  NATIONAL_ID = 'NATIONAL_ID',
  PASSPORT = 'PASSPORT',
  RECEIPT = 'RECEIPT',
 
}

@Entity()
@Index(['uniqueIdentifierNumber'], { unique: true })
@Index(['phone'], { unique: true })
@Index(['status'])
export class EnrolmentEntity extends BaseEntity {
 
  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({
    type: 'enum',
    enum: Gender
  })
  gender: Gender;


  @Column({ unique: true })
  phone: string;

  @Column({ unique: true })
  uniqueIdentifierNumber: string;

  @Column({ type: 'date' })
  dateOfBirth: Date;

  @Column()
  residentialAddress: string;

  @Column({
    type: 'enum',
    enum: GovernmentIdType
  })
  governmentIdType: GovernmentIdType;

  @Column({ nullable: true })
  deviceId: string;

  @Column({ type: 'bigint', nullable: true })
  localId: number; // Android Room DB ID

  // Cloudinary URLs
  @Column({ nullable: true })
  selfieUrl: string;

  @Column({ nullable: true })
  idFrontUrl: string;

  @Column({ nullable: true })
  idBackUrl: string;

  @Column({ nullable: true })
  signedContractUrl: string;

  @Column({
    type: 'enum',
    enum: EnrolmentStatus,
    default: EnrolmentStatus.PENDING_VERIFICATION
  })
  status: EnrolmentStatus;

  @Column({ nullable: false })
  userId: number;

  @ManyToOne(() => UserEntity, (user) => user.enrolments)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;


    // All logs related to the user being verified
  @OneToMany(() => EnrolmentVerificationAuditEntity, (log) => log.reviewedEnrolment)
  verificationLogs: EnrolmentVerificationAuditEntity[];

 
}