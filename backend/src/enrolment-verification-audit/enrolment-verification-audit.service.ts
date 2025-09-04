import { Injectable } from '@nestjs/common';
import { EnrolmentVerificationAuditEntity } from './enrolment-verification-audit.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/user/user.entity';
import { Repository } from 'typeorm';
import { EnrolmentEntity } from 'src/enrolment/entities/enrolment.entity';

@Injectable()
export class EnrolmentVerificationAuditService {

constructor(@InjectRepository(EnrolmentVerificationAuditEntity) private enrolmentVerificationAuditRepository: Repository<EnrolmentVerificationAuditEntity>){}

     async record(isApproved:boolean, reason:string = '', enrolment: EnrolmentEntity,admin: UserEntity){
   const userVerificationAudit = await this.enrolmentVerificationAuditRepository.create({
    isApproved: isApproved,
    reason: reason,
        reviewedEnrolment: enrolment,
        verifiedBy:admin,
        createdAt: new Date()
    })

    await this.enrolmentVerificationAuditRepository.save(userVerificationAudit);
  }
}
