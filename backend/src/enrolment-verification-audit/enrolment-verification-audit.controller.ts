import { Controller } from '@nestjs/common';
import { EnrolmentVerificationAuditService } from './enrolment-verification-audit.service';

@Controller('enrolment-verification-audit')
export class EnrolmentVerificationAuditController {
  constructor(private readonly enrolmentVerificationAuditService: EnrolmentVerificationAuditService) {}
}
