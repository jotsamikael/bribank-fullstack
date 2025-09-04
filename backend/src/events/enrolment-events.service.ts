import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserEntity } from 'src/user/user.entity';
import { UserEventType } from './event-types';
import { EnrolmentEntity } from 'src/enrolment/entities/enrolment.entity';

// Base event interface
export interface BaseUserEvent {
  id: number;
  enrolmentPhone: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}


export interface VerificationDocumentsEvent extends BaseUserEvent {
  documentTypes: string[];
  fileCount: number;
  notes?: string;
}

export interface VerificationStatusEvent extends BaseUserEvent {
  status: 'approved' | 'rejected';
  reason?: string;
  userEmail: string;
  reviewedBy?: {
    id: number;
    email: string;
  };
}



@Injectable()
export class EnrolmentEventsService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  emitVerificationDocumentsUploaded(
    enrolment: EnrolmentEntity, 
    documentTypes: string[], 
    fileCount: number,
    notes?: string
  ): void {
    const event: VerificationDocumentsEvent = {
      id: enrolment.id,
      enrolmentPhone: enrolment.phone,
      timestamp: new Date(),
      documentTypes,
      fileCount,
      notes,
    };
    this.eventEmitter.emit(UserEventType.VERIFICATION_DOCUMENTS_UPLOADED, event);
  }

  emitVerificationStatusChanged(
    enrolment: EnrolmentEntity,
    enrolledBy: UserEntity,
    status: 'approved' | 'rejected',
    reason?: string,
    reviewedBy?: UserEntity
  ): void {
    const event: VerificationStatusEvent = {
      id: enrolment.id,
      enrolmentPhone: enrolment.phone,
      userEmail: enrolledBy.email,
      timestamp: new Date(),
      status,
      reason,
      reviewedBy: reviewedBy ? {
        id: reviewedBy.id,
        email: reviewedBy.email,
      } : undefined,
    };
    
    const eventType = status === 'approved' 
      ? UserEventType.VERIFICATION_APPROVED 
      : UserEventType.VERIFICATION_REJECTED;
    
    this.eventEmitter.emit(eventType, event);
  }

  


 
 
}