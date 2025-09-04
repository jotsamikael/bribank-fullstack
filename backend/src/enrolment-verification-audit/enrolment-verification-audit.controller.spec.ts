import { Test, TestingModule } from '@nestjs/testing';
import { EnrolmentVerificationAuditController } from './enrolment-verification-audit.controller';
import { EnrolmentVerificationAuditService } from './enrolment-verification-audit.service';

describe('EnrolmentVerificationAuditController', () => {
  let controller: EnrolmentVerificationAuditController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EnrolmentVerificationAuditController],
      providers: [EnrolmentVerificationAuditService],
    }).compile();

    controller = module.get<EnrolmentVerificationAuditController>(EnrolmentVerificationAuditController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
