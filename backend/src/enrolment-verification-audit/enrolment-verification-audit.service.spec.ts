import { Test, TestingModule } from '@nestjs/testing';
import { EnrolmentVerificationAuditService } from './enrolment-verification-audit.service';

describe('EnrolmentVerificationAuditService', () => {
  let service: EnrolmentVerificationAuditService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EnrolmentVerificationAuditService],
    }).compile();

    service = module.get<EnrolmentVerificationAuditService>(EnrolmentVerificationAuditService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
