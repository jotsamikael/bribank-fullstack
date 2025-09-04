import { Module } from '@nestjs/common';
import { EnrolmentService } from './enrolment.service';
import { EnrolmentController } from './enrolment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnrolmentEntity } from './entities/enrolment.entity';
import { UserModule } from 'src/user/user.module';
import { FileUploadModule } from 'src/file-upload/file-upload.module';
import { EnrolmentVerificationAuditModule } from 'src/enrolment-verification-audit/enrolment-verification-audit.module';
import { EventsModule } from 'src/events/events.module';
import { EmailModule } from 'src/email/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([EnrolmentEntity]),
    UserModule,
    FileUploadModule,
    EnrolmentVerificationAuditModule,
    EnrolmentModule,
    EventsModule,
    EmailModule
  ],
  controllers: [EnrolmentController],
  providers: [EnrolmentService],
  exports: [EnrolmentService]
})
export class EnrolmentModule {}
