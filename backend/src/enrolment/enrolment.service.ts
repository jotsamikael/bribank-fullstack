import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EnrolmentEntity, EnrolmentStatus } from './entities/enrolment.entity';
import { UserEntity } from 'src/user/user.entity';
import { FileUploadService } from 'src/file-upload/file-upload.service';
import { FilePurpose } from 'src/uploaded-file/uploaded-file-purpose.enum';
import { BatchSyncResponseDto, SyncFailureReason, EnrolmentSyncResultDto } from './dto/batch-sync.dto';
import { Logger } from '@nestjs/common';
import { validateOrReject } from 'class-validator';
import { EnrolmentDataDto } from './dto/batch-sync.dto';
import { plainToClass } from 'class-transformer';
import { VerifyEnrolmentDto } from './dto/VerifyEnrolmentDto';
import { EnrolmentEventsService } from 'src/events/enrolment-events.service';
import { EnrolmentVerificationAuditService } from 'src/enrolment-verification-audit/enrolment-verification-audit.service';
import { EmailTemplatesService } from 'src/email/email-templates.service';
import { FindEnrolmentsQueryDto } from './dto/findEnrolmentsQuery.dto';
import { EnrolmentResponseDto } from './dto/paginatedEnrolmentResponse.dto';
import { PaginatedResponse } from 'src/common/interfaces/paginated-reponse.interfaces';
import { UserService } from 'src/user/user.service';


@Injectable()
export class EnrolmentService {
  // Normalize governmentIdType

 
  private readonly logger = new Logger(EnrolmentService.name);

  constructor(
    @InjectRepository(EnrolmentEntity)
    private enrolmentRepository: Repository<EnrolmentEntity>,
    private fileUploadService: FileUploadService,
    private enrolmentEventsService: EnrolmentEventsService,
    private enrolmentVerificationService: EnrolmentVerificationAuditService,
    private emailTemplatesService: EmailTemplatesService,
    private userService: UserService,

  ) {}




  async batchSync(
    files: { 
      selfieFiles?: Express.Multer.File[]; 
      idFrontFiles?: Express.Multer.File[]; 
      idBackFiles?: Express.Multer.File[]; 
      signedContractFiles?: Express.Multer.File[]; 
    }, 
    enrolmentsData: string, 
    user: UserEntity
  ): Promise<BatchSyncResponseDto> {
    try {
      this.logger.log(`Starting batch sync for user ${user.id}`);

      console.log("enrolmentsData",enrolmentsData)
      console.log("files",files)
      console.log("user",user)

      // Step 1: Parse and validate JSON data
      const enrolments = await this.parseAndValidateEnrolmentsData(enrolmentsData);
      
      // Step 2: Validate file counts and structure
      this.validateFileStructure(files, enrolments);
      
      // Step 3: Process each enrolment
      const results = await this.processEnrolments(files, enrolments, user);
      
      // Step 4: Calculate statistics
      const syncedCount = results.filter(r => r.status === 'SYNCED').length;
      const failedCount = results.filter(r => r.status === 'FAILED').length;

      this.logger.log(`Batch sync completed: ${syncedCount} synced, ${failedCount} failed`);

      return {
        success: true,
        message: `Batch sync completed successfully`,
        data: {
          syncedCount,
          failedCount,
          results
        }
      };

    } catch (error) {
      this.logger.error(`Batch sync failed: ${error.message}`, error.stack);
      
      return {
        success: false,
        message: error.message,
        data: undefined
      };
    }
  }

  private async parseAndValidateEnrolmentsData(enrolmentsData: string): Promise<EnrolmentDataDto[]> {
    try {
      // Debug logging
      console.log('enrolmentsData type:', typeof enrolmentsData);
      console.log('enrolmentsData value:', enrolmentsData);
      console.log('enrolmentsData length:', enrolmentsData?.length);
      
      // Check if enrolmentsData is already parsed or needs parsing
      let parsedData;
      if (typeof enrolmentsData === 'string') {
        console.log('Parsing as JSON string...');
        parsedData = JSON.parse(enrolmentsData);
      } else {
        console.log('Using as already parsed object...');
        parsedData = enrolmentsData; // Already parsed
      }
      
      console.log('parsedData type:', typeof parsedData);
      console.log('parsedData is array:', Array.isArray(parsedData));
      
      if (!Array.isArray(parsedData)) {
        throw new BadRequestException('Enrolments data must be an array');
      }

      const enrolments: EnrolmentDataDto[] = [];
      
      for (const item of parsedData) {
        // Convert timestamp to date string if needed
        if (typeof item.dateOfBirth === 'number') {
          item.dateOfBirth = new Date(item.dateOfBirth).toISOString().split('T')[0];
        }
        
        // Normalize gender
        if (item.gender === 'Male') item.gender = 'MALE';
        if (item.gender === 'Female') item.gender = 'FEMALE';
        
        // Normalize governmentIdType
        if (item.governmentIdType === 'NATIONAL ID') item.governmentIdType = 'NATIONAL_ID';
        if (item.governmentIdType === 'NATIONAL_ID') item.governmentIdType = 'NATIONAL_ID';
        if (item.governmentIdType === 'PASSPORT') item.governmentIdType = 'PASSPORT';
        if (item.governmentIdType === 'RECEIPT') item.governmentIdType = 'RECEIPT';
        
        const enrolment = plainToClass(EnrolmentDataDto, item);
        await validateOrReject(enrolment);
        enrolments.push(enrolment);
      }

      return enrolments;
    } catch (error) {
      console.error('Parse error details:', error);
      if (error instanceof SyntaxError) {
        throw new BadRequestException('Invalid JSON format');
      }
      throw new BadRequestException(`Validation error: ${error.message}`);
    }
  }

  private validateFileStructure(files: any, enrolments: EnrolmentDataDto[]): void {
    const selfieCount = files.selfieFiles?.length || 0;
    const idFrontCount = files.idFrontFiles?.length || 0;
    const idBackCount = files.idBackFiles?.length || 0;
    const contractCount = files.signedContractFiles?.length || 0;

    const expectedSelfies = enrolments.filter(e => e.hasSelfie).length;
    const expectedIdFronts = enrolments.filter(e => e.hasIdFront).length;
    const expectedIdBacks = enrolments.filter(e => e.hasIdBack).length;
    const expectedContracts = enrolments.filter(e => e.hasSignedContract).length;

    if (selfieCount !== expectedSelfies) {
      throw new BadRequestException(
        `Expected ${expectedSelfies} selfie files, got ${selfieCount}`
      );
    }

    if (idFrontCount !== expectedIdFronts) {
      throw new BadRequestException(
        `Expected ${expectedIdFronts} ID front files, got ${idFrontCount}`
      );
    }

    if (idBackCount !== expectedIdBacks) {
      throw new BadRequestException(
        `Expected ${expectedIdBacks} ID back files, got ${idBackCount}`
      );
    }

    if (contractCount !== expectedContracts) {
      throw new BadRequestException(
        `Expected ${expectedContracts} signed contract files, got ${contractCount}`
      );
    }
  }

  private async processEnrolments(
    files: any,
    enrolments: EnrolmentDataDto[],
    user: UserEntity
  ): Promise<EnrolmentSyncResultDto[]> {
    const results: EnrolmentSyncResultDto[] = [];

    for (let i = 0; i < enrolments.length; i++) {
      const enrolment = enrolments[i];
      
      try {
        this.logger.log(`Processing enrolment ${i + 1}/${enrolments.length} (localId: ${enrolment.localId})`);

        // Step 1: Get files for this enrolment index
        const enrolmentFiles = this.getFilesForIndex(files, i);
        
        // Step 2: Upload files to Cloudinary
        const fileUrls = await this.uploadEnrolmentFiles(enrolmentFiles, enrolment, user);
        
        // Step 3: Create enrolment in database
        const serverEnrolment = await this.createEnrolmentFromBatch(enrolment, fileUrls, user);
        
        results.push({
          localId: enrolment.localId,
          serverId: serverEnrolment.id.toString(),
          status: 'SYNCED',
          message: 'Enrolment synced successfully',
          canRetry: false,
          fileUrls
        });

        this.logger.log(`Enrolment ${enrolment.localId} synced successfully`);

      } catch (error) {
        this.logger.error(`Failed to sync enrolment ${enrolment.localId}: ${error.message}`);
        
        // Determine failure reason and retry capability
        const failureInfo = this.analyzeFailure(error);
        
        results.push({
          localId: enrolment.localId,
          serverId: undefined,
          status: 'FAILED',
          message: error.message,
          failureReason: failureInfo.reason,
          canRetry: failureInfo.canRetry,
          fileUrls: undefined
        });
      }
    }

    return results;
  }

  private analyzeFailure(error: any): { reason: SyncFailureReason; canRetry: boolean } {
    const errorMessage = error.message?.toLowerCase() || '';
    
    // Check for data validation errors (cannot retry)
    if (errorMessage.includes('duplicate phone') || errorMessage.includes('phone number already exists')) {
      return { reason: SyncFailureReason.DUPLICATE_PHONE, canRetry: false };
    }
    
    if (errorMessage.includes('duplicate unique identifier') || errorMessage.includes('uin already exists')) {
      return { reason: SyncFailureReason.DUPLICATE_UIN, canRetry: false };
    }
    
    if (errorMessage.includes('invalid data') || errorMessage.includes('validation error')) {
      return { reason: SyncFailureReason.INVALID_DATA, canRetry: false };
    }
    
    if (errorMessage.includes('missing required fields')) {
      return { reason: SyncFailureReason.MISSING_REQUIRED_FIELDS, canRetry: false };
    }
    
    // Check for authentication errors (can retry after login)
    if (errorMessage.includes('unauthorized') || errorMessage.includes('401')) {
      return { reason: SyncFailureReason.UNAUTHORIZED, canRetry: true };
    }
    
    if (errorMessage.includes('token expired') || errorMessage.includes('invalid token')) {
      return { reason: SyncFailureReason.TOKEN_EXPIRED, canRetry: true };
    }
    
    // Check for file upload errors (can retry)
    if (errorMessage.includes('file upload') || errorMessage.includes('cloudinary') || errorMessage.includes('upload failed')) {
      return { reason: SyncFailureReason.FILE_UPLOAD_FAILED, canRetry: true };
    }
    
    if (errorMessage.includes('timeout') || errorMessage.includes('network') || errorMessage.includes('connection')) {
      return { reason: SyncFailureReason.NETWORK_ERROR, canRetry: true };
    }
    
    // Default to server error (can retry)
    return { reason: SyncFailureReason.SERVER_ERROR, canRetry: true };
  }

  private getFilesForIndex(files: any, index: number): any {
    return {
      selfie: files.selfieFiles?.[index],
      idFront: files.idFrontFiles?.[index],
      idBack: files.idBackFiles?.[index],
      signedContract: files.signedContractFiles?.[index]
    };
  }

  private async uploadEnrolmentFiles(
    files: any, 
    enrolment: EnrolmentDataDto, 
    user: UserEntity
  ): Promise<any> {
    const fileUrls: any = {};

    try {
      // Upload selfie if exists
      if (files.selfie && enrolment.hasSelfie) {
        const selfieUpload = await this.fileUploadService.uploadFile(
          files.selfie,
          FilePurpose.SELFIE,
          user
        );
        fileUrls.selfie = selfieUpload.fileUrl;
      }

      // Upload ID front if exists
      if (files.idFront && enrolment.hasIdFront) {
        const idFrontUpload = await this.fileUploadService.uploadFile(
          files.idFront,
          FilePurpose.ID_FRONT,
          user
        );
        fileUrls.idFront = idFrontUpload.fileUrl;
      }

      // Upload ID back if exists
      if (files.idBack && enrolment.hasIdBack) {
        const idBackUpload = await this.fileUploadService.uploadFile(
          files.idBack,
          FilePurpose.ID_BACK,
          user
        );
        fileUrls.idBack = idBackUpload.fileUrl;
        }

      // Upload signed contract if exists
      if (files.signedContract && enrolment.hasSignedContract) {
        const signedContractUpload = await this.fileUploadService.uploadFile(
          files.signedContract,
          FilePurpose.SIGNED_CONTRACT,
          user
        );
        fileUrls.signedContract = signedContractUpload.fileUrl;
      }

      return fileUrls;
    } catch (error) {
      this.logger.error(`Failed to upload files for enrolment ${enrolment.localId}: ${error.message}`);
      throw new Error(`File upload failed: ${error.message}`);
    }
  }

  private async createEnrolmentFromBatch(
    enrolmentData: EnrolmentDataDto,
    fileUrls: any,
    user: UserEntity
  ): Promise<EnrolmentEntity> {
    try {
      // Check for duplicate phone number
      const existingEnrolment = await this.enrolmentRepository.findOne({
        where: { phone: enrolmentData.phone }
      });

      if (existingEnrolment) {
        throw new Error(`Phone number ${enrolmentData.phone} already exists`);
      }

      // Check for duplicate unique identifier
      const existingId = await this.enrolmentRepository.findOne({
        where: { uniqueIdentifierNumber: enrolmentData.uniqueIdentifierNumber }
      });

      if (existingId) {
        throw new Error(`Unique identifier ${enrolmentData.uniqueIdentifierNumber} already exists`);
      }

      // Create new enrolment
      const enrolment = this.enrolmentRepository.create({
        firstName: enrolmentData.firstName,
        lastName: enrolmentData.lastName,
        gender: enrolmentData.gender as any,
        phone: enrolmentData.phone,
        uniqueIdentifierNumber: enrolmentData.uniqueIdentifierNumber,
        dateOfBirth: new Date(enrolmentData.dateOfBirth),
        residentialAddress: enrolmentData.residentialAddress,
        governmentIdType: enrolmentData.governmentIdType as any,
        selfieUrl: fileUrls.selfie,
        idFrontUrl: fileUrls.idFront,
        idBackUrl: fileUrls.idBack,
        signedContractUrl: fileUrls.signedContract,
        status: EnrolmentStatus.PENDING_VERIFICATION,
        userId: user.id,
        user: user,
        localId: enrolmentData.localId
      });

      const savedEnrolment = await this.enrolmentRepository.save(enrolment);
      
      this.logger.log(`Created enrolment with ID: ${savedEnrolment.id}`);
      
      return savedEnrolment;
    } catch (error) {
      this.logger.error(`Failed to create enrolment: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all enrolments
   */
     async getAll(query: FindEnrolmentsQueryDto): Promise<PaginatedResponse<EnrolmentResponseDto>> {
    const { page = 1, limit = 10,  ...otherFilters } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.enrolmentRepository
      .createQueryBuilder('enrolment')

    if (otherFilters.uniqueIdentifierNumber) {
      queryBuilder.andWhere('LOWER(enrolment.uniqueIdentifierNumber) LIKE LOWER(:uniqueIdentifierNumber)', { uniqueIdentifierNumber: `%${otherFilters.uniqueIdentifierNumber}%` });
    }

    if (otherFilters.dateOfBirth) {
      const dateString = new Date(otherFilters.dateOfBirth).toISOString().split('T')[0];
      queryBuilder.andWhere('DATE(enrolment.dateOfBirth) = :dateString', { dateString });
    }

    if (otherFilters.status) {
      queryBuilder.andWhere('enrolment.status = :status', { status: otherFilters.status });
    }

    if (otherFilters.phoneNumber) {
      queryBuilder.andWhere('LOWER(enrolment.phone) LIKE LOWER(:phone)', { phone: `%${otherFilters.phoneNumber}%` });
    }

    if (otherFilters.governmentIdType) {
      queryBuilder.andWhere('enrolment.governmentIdType = :governmentIdType', { governmentIdType: otherFilters.governmentIdType });
    }

    if (otherFilters.gender) {
      queryBuilder.andWhere('enrolment.gender = :gender', { gender: otherFilters.gender });
    }


    if (otherFilters.createdDate) {
      const dateString = new Date(otherFilters.createdDate).toISOString().split('T')[0];
      queryBuilder.andWhere('DATE(enrolment.created_at) = :dateString', { dateString });
    }

   
    // Apply sorting
    let sortField = 'createdAt';
    let sortDirection = 'desc';
    const validSortFields = ['createdAt'];
    const validSortDirections = ['asc', 'desc'];

    if (validSortFields.includes(sortField) && validSortDirections.includes(sortDirection)) {
      queryBuilder.orderBy(`enrolment.${sortField}`, sortDirection.toUpperCase() as 'ASC' | 'DESC');
    } else {
      queryBuilder.orderBy('enrolment.createdAt', 'DESC'); // default
    }

    // Get total count
    const totalItems = await queryBuilder.getCount();
    console.log('🔍 Total items found:', totalItems);

    // Apply pagination
    queryBuilder.skip(skip).take(limit);

    // Execute query
    const enrolments = await queryBuilder.getMany();
    console.log(' enrolments retrieved:', enrolments.length);

    // Debug: Log enrolment details
    enrolments.forEach((enrolment, index) => {
      console.log(` enrolment ${index + 1}:`, {
        id: enrolment.id,
        phone: enrolment.phone,
        firstName: enrolment.firstName,
        lastName: enrolment.lastName,
        status: enrolment.status
      });
    });

    // Map to response DTOs 
    const enrolmentResponses = await Promise.all(
      enrolments.map(enrolment => this.mapToEnrolmentResponseDto(enrolment))
    );

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalItems / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      items: enrolmentResponses,
      meta: {
        currentPage: page,
        itemsPerPage: limit,
        totalItems,
        totalPages,
        hasNextPage,
        hasPreviousPage
      }
    };
  }
  mapToEnrolmentResponseDto(enrolment: EnrolmentEntity): EnrolmentResponseDto {
    return {
      id: enrolment.id,
      firstName: enrolment.firstName,
      lastName: enrolment.lastName,
      gender: enrolment.gender,
      phone: enrolment.phone,
      uniqueIdentifierNumber: enrolment.uniqueIdentifierNumber,
      dateOfBirth: enrolment.dateOfBirth,
      residentialAddress: enrolment.residentialAddress,
      governmentIdType: enrolment.governmentIdType,
      deviceId: enrolment.deviceId,
      localId: enrolment.localId?.toString(),
      selfieUrl: enrolment.selfieUrl,
      idFrontUrl: enrolment.idFrontUrl,
      idBackUrl: enrolment.idBackUrl,
      signedContractUrl: enrolment.signedContractUrl,
      status: enrolment.status,
      createdAt: enrolment.createdAt,
      updatedAt: enrolment.updatedAt
    };
  }




  /**
   * Verify enrolment
   */
  async verifyEnrolment(
    idEnrolment: number,
    verifyEnrolmentDto: VerifyEnrolmentDto,
    admin: UserEntity,
  ) {
    //get enrolment
    const enrolment = await this.enrolmentRepository.findOne({
      where: { id: idEnrolment },
    });
    //if enrolment doesn't exist
    if (!enrolment) {
      throw new NotFoundException(`Enrolment with id ${idEnrolment} not found`);
    }

    //get enrolled by
    const enrolledBy = await this.userService.findById(enrolment.userId);

    if (!enrolledBy) {
      throw new NotFoundException(`User with id ${enrolment.userId} not found`);
    }

    //response says enrolment is approved
    if (verifyEnrolmentDto.approved) {
      // Approval logic
      enrolment.status = EnrolmentStatus.APPROVED;
      await this.enrolmentRepository.save(enrolment);
    } else {
      // Rejection logic - your approach
      enrolment.status = EnrolmentStatus.REJECTED;
      await this.enrolmentRepository.save(enrolment);
      
      // Delete verification files
      await this.deleteUserVerificationFiles(enrolment.id);
    }

    // Emit event and record audit
    this.enrolmentEventsService.emitVerificationStatusChanged(
      enrolment, 
      enrolledBy,
      verifyEnrolmentDto.approved ? 'approved' : 'rejected', 
      verifyEnrolmentDto.reason, 
      admin
    );

    await this.enrolmentVerificationService.record(
      verifyEnrolmentDto.approved,
      verifyEnrolmentDto.reason,
      enrolment,
      admin,
    );

    // Send email notification
    //await this.sendVerificationStatusEmail(enrolment, verifyEnrolmentDto);

    return {
      message: `User verification ${verifyEnrolmentDto.approved ? 'approved' : 'rejected'} successfully`,
      enrolment: {
        id: enrolment.id,
        phone: enrolment.phone,
        firstName: enrolment.firstName,
        lastName: enrolment.lastName,
        status: enrolment.status
      }
    };
  }


  /*private async sendVerificationStatusEmail(enrolment: EnrolmentEntity, verifyEnrolmentDto: VerifyEnrolmentDto) {
    // Add this new method to send verification status emails
  try {
    const emailTemplate = this.emailTemplatesService.getVerificationStatusTemplate(
      enrolment.firstName,
      verifyEnrolmentDto.approved,
      verifyEnrolmentDto.reason
    );

    await this.emailService.sendEmail({
      to: enrolment.email,
      subject: verifyEnrolmentDto.approved 
        ? 'Account Verification Approved - Bribank' 
        : 'Account Verification Update - Bribank',
      html: emailTemplate
    });
  } catch (error) {
    // Assuming 'logger' is available from NestJS context or imported
    // For now, we'll just log the error
    console.error(`Failed to send verification status email to ${enrolment.email}:`, error);
  }

  }*/
  
  async deleteUserVerificationFiles(id: any) {
     try {
    // Get only verification files (SELFIE, ID_FRONT, ID_BACK)
    const verificationFiles = await this.fileUploadService.getUserVerificationFiles(id);
    
    console.log(`Found ${verificationFiles.length} verification files to delete for enrolment ${id}`);
    
    // Delete each verification file
    for (const file of verificationFiles) {
      try {
        await this.fileUploadService.remove(file.id);
        console.log(`Deleted verification file: ${file.originalName} (${file.purpose})`);
      } catch (fileError) {
        console.error(`Error deleting file ${file.id}:`, fileError);
        // Continue with other files even if one fails
      }
    }
    
    console.log(`Successfully deleted ${verificationFiles.length} verification files for enrolment ${id}`);
  } catch (error) {
    console.error(`Error in deleteUserVerificationFiles for user ${id}:`, error);
    // Don't throw error to avoid breaking the verification process
  }
  }
}
