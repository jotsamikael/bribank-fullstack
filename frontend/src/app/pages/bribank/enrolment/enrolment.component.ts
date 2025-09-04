import { AfterViewInit, Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { NotificationService } from 'src/app/core/services/notification.service';
import { EnrolmentResponseDto } from 'src/app/bribankbackend/models';
import { EnrolmentsService } from 'src/app/bribankbackend/services';
import Swal from 'sweetalert2';
import { FormControl } from '@angular/forms';

// Enrolment filters interface
export interface EnrolmentFilters {
  page?: number;
  limit?: number;
  firstName?: string;
  lastName?: string;
  phone?: string;
  uniqueIdentifierNumber?: string;
  dateOfBirth?: string;
  status?: 'PENDING_VERIFICATION' | 'REJECTED' | 'APPROVED';
  governmentIdType?: 'NATIONAL_ID' | 'PASSPORT' | 'RECEIPT'; // Fix: use literal types
  gender?: 'MALE' | 'FEMALE' | 'OTHER'; // Fix: use literal types
  orderBy?: 'createdAt:desc' | 'createdAt:asc';
}

@Component({
  selector: 'app-enrolment',
  templateUrl: './enrolment.component.html',
  styleUrls: ['./enrolment.component.scss']
})
export class EnrolmentComponent implements OnInit, AfterViewInit {
  breadCrumbItems: Array<{}>;
  
  // Table properties
  displayedColumns: string[] = [
    'firstName', 
    'phone', 
    'uniqueIdentifierNumber', 
    'governmentIdType', 
    'gender', 
    'status', 
    'createdAt', 
    'actions'
  ];
  dataSource: MatTableDataSource<EnrolmentResponseDto> = new MatTableDataSource<EnrolmentResponseDto>([]);
 
  // Pagination properties
  totalItems = 0;
  currentPage = 1;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 50];
   
  // Loading state
  isLoading = false;
  
  // Filters
  filters: EnrolmentFilters = {
    page: 1,
    limit: 10,
    orderBy: 'createdAt:desc' as const
  };
  
  // Search controls
  firstNameSearchControl = new FormControl('');
  lastNameSearchControl = new FormControl('');
  phoneSearchControl = new FormControl('');
  uniqueIdSearchControl = new FormControl('');
  
  // Filter controls
  statusFilter = new FormControl<'PENDING_VERIFICATION' | 'REJECTED' | 'APPROVED' | null>(null);
  governmentIdTypeFilter = new FormControl<'NATIONAL_ID' | 'PASSPORT' | 'RECEIPT' | null>(null);
  genderFilter = new FormControl<'MALE' | 'FEMALE' | 'OTHER' | null>(null);
  dateOfBirthFilter = new FormControl<string | null>(null);
  
  // Filter options
  statusOptions: ('PENDING_VERIFICATION' | 'REJECTED' | 'APPROVED')[] = [
    'PENDING_VERIFICATION',
    'REJECTED',
    'APPROVED'
  ];
  
  governmentIdTypeOptions = [
    'NATIONAL_ID',
    'PASSPORT',
    'RECEIPT'
  ];
  
  genderOptions = [
    'MALE',
    'FEMALE',
    'OTHER'
  ];

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  // Verification modal properties
  selectedEnrolment: EnrolmentResponseDto | null = null;
  selectedImageUrl = "";
  selectedImagePurpose = "";
  isSubmitting = false;
  // Removed: showRejectionReason and rejectionReasonControl

  @ViewChild('enrolmentVerificationModal') enrolmentVerificationModal: TemplateRef<any>;
  @ViewChild('imageModal') imageModal: TemplateRef<any>;

  private currentDialogRef: MatDialogRef<any> | null = null;

  constructor(
    private enrolmentService: EnrolmentsService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.breadCrumbItems = [{ label: 'Tables' }, { label: 'Enrolment Management', active: true }];
    
    // Set up search debouncing
    this.setupSearchDebouncing();
      
    // Load initial data
    this.loadEnrolments();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  /**
   * Load enrolment data from API
   */
  loadEnrolments(): void {
    this.isLoading = true;
    
    this.enrolmentService.enrolmentControllerGetAllEnrolments(this.filters).subscribe({
      next: (response: any) => {
        console.log('Enrolment data:', response);
        
        // Handle the response structure: {items: Array, meta: Object}
        if (response && response.items) {
          this.dataSource.data = response.items;
          this.totalItems = response.meta?.totalItems || 0;
          this.currentPage = response.meta?.currentPage || 1;
          this.pageSize = response.meta?.itemsPerPage || 10;
        } else {
          this.dataSource.data = [];
          this.totalItems = 0;
        }
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading enrolments:', error);
        this.notificationService.error('Failed to load enrolment data. Please try again.');
        this.isLoading = false;
      }
    });
  }

  /**
   * Handle pagination changes
   */
  onPageChange(event: PageEvent): void {
    this.filters.page = event.pageIndex + 1;
    this.filters.limit = event.pageSize;
    this.currentPage = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadEnrolments();
  }

  /**
   * Handle sorting changes
   */
  onSortChange(event: Sort): void {
    if (event.direction && event.active === 'createdAt') {
      this.filters.orderBy = `createdAt:${event.direction}` as 'createdAt:asc' | 'createdAt:desc';
    } else {
      this.filters.orderBy = 'createdAt:desc';
    }
    this.loadEnrolments();
  }

  /**
   * Apply filters
   */
  applyFilters(): void {
    this.filters.status = this.statusFilter.value || undefined;
    this.filters.governmentIdType = this.governmentIdTypeFilter.value || undefined;
    this.filters.gender = this.genderFilter.value || undefined;
    this.filters.dateOfBirth = this.dateOfBirthFilter.value || undefined;
    this.filters.page = 1; // Reset to first page
    this.loadEnrolments();
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.firstNameSearchControl.setValue('');
    this.lastNameSearchControl.setValue('');
    this.phoneSearchControl.setValue('');
    this.uniqueIdSearchControl.setValue('');
    this.statusFilter.setValue(null);
    this.governmentIdTypeFilter.setValue(null);
    this.genderFilter.setValue(null);
    this.dateOfBirthFilter.setValue(null);
    
    this.filters = {
      page: 1,
      limit: this.pageSize,
      orderBy: 'createdAt:desc'
    };
    
    this.loadEnrolments();
  }

  /**
   * Format date for display
   */
  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Get status badge class
   */
  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'PENDING_VERIFICATION':
        return 'bg-warning';
      case 'APPROVED':
        return 'bg-success';
      case 'REJECTED':
        return 'bg-danger';
      case 'SYNC_FAILED':
        return 'bg-secondary';
      default:
        return 'bg-info';
    }
  }

  /**
   * Get status display text
   */
  getStatusDisplayText(status: string): string {
    switch (status) {
      case 'PENDING_VERIFICATION':
        return 'Pending Verification';
      case 'APPROVED':
        return 'Approved';
      case 'REJECTED':
        return 'Rejected';
      case 'SYNC_FAILED':
        return 'Sync Failed';
      default:
        return status;
    }
  }

  /**
   * Set up search input debouncing
   */
  private setupSearchDebouncing(): void {
    // First name search debouncing
    this.firstNameSearchControl.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(value => {
      this.filters.firstName = value || undefined;
      this.filters.page = 1;
      this.loadEnrolments();
    });

    // Last name search debouncing
    this.lastNameSearchControl.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(value => {
      this.filters.lastName = value || undefined;
      this.filters.page = 1;
      this.loadEnrolments();
    });

    // Phone search debouncing
    this.phoneSearchControl.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(value => {
      this.filters.phone = value || undefined;
      this.filters.page = 1;
      this.loadEnrolments();
    });

    // Unique ID search debouncing
    this.uniqueIdSearchControl.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(value => {
      this.filters.uniqueIdentifierNumber = value || undefined;
      this.filters.page = 1;
      this.loadEnrolments();
    });
  }

  /**
   * View enrolment details
   */
  onViewEnrolment(enrolment: EnrolmentResponseDto): void {
    Swal.fire({
      title: `${enrolment.firstName} ${enrolment.lastName}`,
      html: `
        <div class="text-start">
          <p><strong>Phone:</strong> ${enrolment.phone}</p>
          <p><strong>Unique ID:</strong> ${enrolment.uniqueIdentifierNumber}</p>
          <p><strong>Date of Birth:</strong> ${this.formatDate(enrolment.dateOfBirth)}</p>
          <p><strong>Gender:</strong> ${enrolment.gender}</p>
          <p><strong>Government ID Type:</strong> ${enrolment.governmentIdType}</p>
          <p><strong>Residential Address:</strong> ${enrolment.residentialAddress}</p>
          <p><strong>Status:</strong> <span class="badge ${this.getStatusBadgeClass(enrolment.status)}">${this.getStatusDisplayText(enrolment.status)}</span></p>
          <p><strong>Created:</strong> ${this.formatDate(enrolment.createdAt)}</p>
          <p><strong>Device ID:</strong> ${enrolment.deviceId || 'N/A'}</p>
          <p><strong>Local ID:</strong> ${enrolment.localId || 'N/A'}</p>
        </div>
      `,
      icon: 'info',
      confirmButtonColor: '#556ee6',
      confirmButtonText: 'Close'
    });
  }

  /**
   * Approve enrolment - Updated to use verification modal
   */
  onApproveEnrolment(enrolment: EnrolmentResponseDto): void {
    this.onReviewEnrolment(enrolment);
  }

  /**
   * Reject enrolment - Updated to use verification modal
   */
  onRejectEnrolment(enrolment: EnrolmentResponseDto): void {
    this.onReviewEnrolment(enrolment);
  }

  /**
   * Review enrolment KYC documents
   */
  onReviewEnrolment(enrolment: EnrolmentResponseDto): void {
    this.selectedEnrolment = enrolment;
    // Removed: this.showRejectionReason = false;
    // Removed: this.rejectionReasonControl.setValue('');
    
    this.currentDialogRef = this.dialog.open(this.enrolmentVerificationModal, {
      disableClose: true
    });

    this.currentDialogRef.afterClosed().subscribe(() => {
      this.selectedEnrolment = null;
      // Removed: this.showRejectionReason = false;
      // Removed: this.rejectionReasonControl.setValue('');
    });
  }

  /**
   * Handle approve button click in verification modal
   */
  onApproveClick(): void {
    if (!this.selectedEnrolment) return;
    
    // Show confirmation dialog
    Swal.fire({
      title: 'Approve Enrolment?',
      text: `Are you sure you want to approve ${this.selectedEnrolment.firstName} ${this.selectedEnrolment.lastName}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#34c38f',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, approve!',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.isSubmitting = true;
        this.verifyEnrolment(this.selectedEnrolment!.id, true);
      }
    });
  }

  /**
   * Handle reject button click in verification modal
   */
  onRejectClick(): void {
    if (!this.selectedEnrolment) return;
    
    // Show rejection reason input dialog
    Swal.fire({
      title: 'Reject Enrolment?',
      text: `Are you sure you want to reject ${this.selectedEnrolment.firstName} ${this.selectedEnrolment.lastName}?`,
      icon: 'warning',
      input: 'textarea',
      inputLabel: 'Rejection Reason',
      inputPlaceholder: 'Please provide a reason for rejection...',
      inputValidator: (value) => {
        if (!value || value.trim().length === 0) {
          return 'Rejection reason is required!';
        }
        if (value.trim().length < 10) {
          return 'Rejection reason must be at least 10 characters long!';
        }
        return null;
      },
      showCancelButton: true,
      confirmButtonColor: '#f46a6a',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, reject!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      inputAutoFocus: true
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.isSubmitting = true;
        this.verifyEnrolment(this.selectedEnrolment!.id, false, result.value.trim());
      }
    });
  }

  /**
   * Open image modal for full-size viewing
   */
  openImageModal(imageUrl: string, purpose: string): void {
    this.selectedImageUrl = imageUrl;
    this.selectedImagePurpose = purpose;
    
    const dialogRef = this.dialog.open(this.imageModal, {
      maxWidth:'60vw'
    });
    
    dialogRef.afterClosed().subscribe(() => {
      this.selectedImageUrl = "";
      this.selectedImagePurpose = "";
    });
  }

  /**
   * Get count of verification files
   */
  getVerificationFilesCount(): number {
    if (!this.selectedEnrolment) return 0;
    
    let count = 0;
    if (this.selectedEnrolment.selfieUrl) count++;
    if (this.selectedEnrolment.idFrontUrl) count++;
    if (this.selectedEnrolment.idBackUrl) count++;
    if (this.selectedEnrolment.signedContractUrl) count++;
    
    return count;
  }

  /**
   * Verify enrolment (approve/reject) - Updated to handle rejection reason
   */
  private verifyEnrolment(enrolmentId: number, approved: boolean, reason?: string): void {
    this.isLoading = true;
    
    const defaultReason = approved ? 'Enrolment approved by admin' : 'Enrolment rejected by admin';
    const finalReason = reason || defaultReason;
    
    this.enrolmentService.enrolmentControllerVerifyUserAccount({
      id: enrolmentId,
      body: {
        approved,
        reason: finalReason
      }
    }).subscribe({
      next: (response) => {
        const action = approved ? 'approved' : 'rejected';
        
        // Close the verification modal
        if (this.currentDialogRef) {
          this.currentDialogRef.close();
        }
        
        Swal.fire({
          title: `${action.charAt(0).toUpperCase() + action.slice(1)}!`,
          text: `Enrolment has been ${action} successfully.`,
          icon: 'success',
          confirmButtonColor: '#34c38f'
        });
        
        this.loadEnrolments();
        this.isLoading = false;
        this.isSubmitting = false;
      },
      error: (error) => {
        console.error(`Error ${approved ? 'approving' : 'rejecting'} enrolment:`, error);
        Swal.fire({
          title: 'Error!',
          text: `Failed to ${approved ? 'approve' : 'reject'} enrolment. Please try again.`,
          icon: 'error',
          confirmButtonColor: '#f46a6a'
        });
        this.isLoading = false;
        this.isSubmitting = false;
      }
    });
  }
}
