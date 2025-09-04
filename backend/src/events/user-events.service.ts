import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserEntity } from 'src/user/user.entity';
import { UserEventType } from './event-types';
import { EnrolmentEntity } from 'src/enrolment/entities/enrolment.entity';

// Base event interface
export interface BaseUserEvent {
  userId: number;
  userEmail: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// Specific event interfaces
export interface UserRegisteredEvent extends BaseUserEvent {
  user: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export interface PhoneVerificationEvent extends BaseUserEvent {
  phoneNumber: string;
  verificationCode?: string;
}

export interface VerificationDocumentsEvent extends BaseUserEvent {
  documentTypes: string[];
  fileCount: number;
  notes?: string;
}

export interface VerificationStatusEvent extends BaseUserEvent {
  enrolment: EnrolmentEntity;
  status: 'approved' | 'rejected';
  reason?: string;
  reviewedBy?: {
    id: number;
    email: string;
  };
}

export interface TravelEvent extends BaseUserEvent {
  travelId: number;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureDate: Date;
}

export interface DemandEvent extends BaseUserEvent {
  demandId: number;
  title: string;
  originAirport: string;
  destinationAirport: string;
  deliveryDate: Date;
}

export interface RequestEvent extends BaseUserEvent {
  requestId: number;
  requestType: 'GoAndGo' | 'GoAndGive';
  offerPrice: number;
  relatedTravelId?: number;
  relatedDemandId?: number;
}

export interface TransactionEvent extends BaseUserEvent {
  transactionId: number;
  amount: number;
  status: 'pending' | 'paid' | 'refunded' | 'cancelled';
  paymentMethod: string;
}

export interface MessageEvent extends BaseUserEvent {
  messageId: number;
  receiverId: number;
  requestId: number;
  content: string;
}

export interface ReviewEvent extends BaseUserEvent {
  reviewId: number;
  revieweeId: number;
  rating: number;
  comment?: string;
}

@Injectable()
export class UserEventsService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  // Authentication Events
  emitUserRegistered(user: UserEntity): void {
    const event: UserRegisteredEvent = {
      userId: user.id,
      userEmail: user.email,
      timestamp: new Date(),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
    this.eventEmitter.emit(UserEventType.USER_REGISTERED, event);
  }

  emitUserLoggedIn(user: UserEntity, ipAddress?: string): void {
    const event: BaseUserEvent = {
      userId: user.id,
      userEmail: user.email,
      timestamp: new Date(),
      metadata: { ipAddress, userAgent: 'web' },
    };
    this.eventEmitter.emit(UserEventType.USER_LOGGED_IN, event);
  }

  emitPasswordChanged(user: UserEntity): void {
    const event: BaseUserEvent = {
      userId: user.id,
      userEmail: user.email,
      timestamp: new Date(),
    };
    this.eventEmitter.emit(UserEventType.PASSWORD_CHANGED, event);
  }

  // Verification Events
  emitPhoneVerificationRequested(user: UserEntity, phoneNumber: string): void {
    const event: PhoneVerificationEvent = {
      userId: user.id,
      userEmail: user.email,
      timestamp: new Date(),
      phoneNumber,
    };
    this.eventEmitter.emit(UserEventType.PHONE_VERIFICATION_REQUESTED, event);
  }

  emitPhoneVerified(user: UserEntity, phoneNumber: string): void {
    const event: PhoneVerificationEvent = {
      userId: user.id,
      userEmail: user.email,
      timestamp: new Date(),
      phoneNumber,
    };
    this.eventEmitter.emit(UserEventType.PHONE_VERIFIED, event);
  }

  emitVerificationDocumentsUploaded(
    user: UserEntity, 
    documentTypes: string[], 
    fileCount: number,
    notes?: string
  ): void {
    const event: VerificationDocumentsEvent = {
      userId: user.id,
      userEmail: user.email,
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
      enrolment: enrolment,
      userId: enrolledBy.id,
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