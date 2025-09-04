import { Module } from '@nestjs/common';
import { EnrolmentVerificationAuditService } from './enrolment-verification-audit.service';
import { EnrolmentVerificationAuditController } from './enrolment-verification-audit.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnrolmentVerificationAuditEntity } from './enrolment-verification-audit.entity';

@Module({
  imports:[TypeOrmModule.forFeature([EnrolmentVerificationAuditEntity])],
  controllers: [EnrolmentVerificationAuditController],
  providers: [EnrolmentVerificationAuditService],
  exports:[EnrolmentVerificationAuditService]
})
export class EnrolmentVerificationAuditModule {}
