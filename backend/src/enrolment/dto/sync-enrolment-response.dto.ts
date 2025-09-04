// src/enrolment/dto/sync-enrolment-response.dto.ts
export class EnrolmentSyncResultDto {
  status: 'SYNCED' | 'FAILED';
  message: string;
  fileUrls?: {
    selfie?: string;
    idFront?: string;
    idBack?: string;
    signedContract?: string;
  };
}

export class SyncEnrolmentResponseDto {
  success: boolean;
  message: string;
  data: {
    syncedCount: number;
    failedCount: number;
    results: EnrolmentSyncResultDto[];
  };
}