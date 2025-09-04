import { Injectable } from '@nestjs/common';

@Injectable()
export class EmailTemplatesService {
  private readonly baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

  getWelcomeTemplate(userName: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome to Bribank</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 10px 20px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Bribank!</h1>
          </div>
          <div class="content">
            <h2>Hello ${userName},</h2>
            <p>Welcome to Bribank! Your account has been successfully created.</p>
            <p>We're excited to have you join our community of travelers and package senders.</p>
            <p>To get started:</p>
            <ul>
              <li>Complete your profile</li>
              <li>Verify your phone number</li>
              <li>Upload verification documents</li>
              <li>Start posting travels or demands</li>
            </ul>
            <p style="text-align: center;">
              <a href="${this.baseUrl}/dashboard" class="button">Go to Dashboard</a>
            </p>
          </div>
          <div class="footer">
            <p>© 2024 Bribank. All rights reserved.</p>
            <p>If you didn't create this account, please ignore this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getPhoneVerificationTemplate(userName: string, verificationCode: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Phone Verification - Bribank</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2196F3; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .verification-code { font-size: 24px; font-weight: bold; text-align: center; padding: 20px; background: #e3f2fd; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Phone Verification</h1>
          </div>
          <div class="content">
            <h2>Hello ${userName},</h2>
            <p>Please use the following verification code to verify your phone number:</p>
            <div class="verification-code">${verificationCode}</div>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this verification, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>© 2024 Bribank. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getVerificationDocumentsReceivedTemplate(userName: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Documents Received - Bribank</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #FF9800; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Documents Received</h1>
          </div>
          <div class="content">
            <h2>Hello ${userName},</h2>
            <p>We have received your verification documents and they are now under review.</p>
            <p>Our team will review your documents within 24-48 hours and you will receive an email notification once the review is complete.</p>
            <p>Thank you for your patience!</p>
          </div>
          <div class="footer">
            <p>© 2024 Bribank. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getVerificationApprovedTemplate(userName: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Account Verified - Bribank</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 10px 20px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Account Verified!</h1>
          </div>
          <div class="content">
            <h2>Congratulations ${userName}!</h2>
            <p>Your account has been successfully verified. You can now:</p>
            <ul>
              <li>Post travel declarations</li>
              <li>Publish delivery demands</li>
              <li>Make requests to other users</li>
              <li>Complete transactions</li>
            </ul>
            <p style="text-align: center;">
              <a href="${this.baseUrl}/dashboard" class="button">Start Using Bribank</a>
            </p>
          </div>
          <div class="footer">
            <p>© 2024 Bribank. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getVerificationRejectedTemplate(userName: string, reason: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Verification Update - Bribank</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f44336; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .reason { background: #ffebee; padding: 15px; border-left: 4px solid #f44336; margin: 20px 0; }
          .button { display: inline-block; padding: 10px 20px; background: #2196F3; color: white; text-decoration: none; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Verification Update</h1>
          </div>
          <div class="content">
            <h2>Hello ${userName},</h2>
            <p>We regret to inform you that your verification documents could not be approved at this time.</p>
            <div class="reason">
              <strong>Reason:</strong> ${reason}
            </div>
            <p>Please review the reason above and submit new documents that meet our requirements.</p>
            <p style="text-align: center;">
              <a href="${this.baseUrl}/verification" class="button">Resubmit Documents</a>
            </p>
          </div>
          <div class="footer">
            <p>© 2024 Bribank. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }



  getEmailVerificationTemplate(userName: string, verificationCode: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Email Verification - Bribank</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .verification-code { font-size: 24px; font-weight: bold; text-align: center; padding: 20px; background: #e8f5e8; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Email Verification</h1>
          </div>
          <div class="content">
            <h2>Hello ${userName},</h2>
            <p>Please use the following verification code to verify your email address:</p>
            <div class="verification-code">${verificationCode}</div>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this verification, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>© 2024 Bribank. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // Add this method to generate verification status email templates
  getVerificationStatusTemplate(
    firstName: string, 
    isApproved: boolean, 
    reason?: string
  ): string {
    const statusText = isApproved ? 'approved' : 'rejected';
    const statusColor = isApproved ? '#28a745' : '#dc3545';
    const statusIcon = isApproved ? '✅' : '❌';

    const rejectionContent = `
      <div class="alert alert-warning">
        <h4>What happens next?</h4>
        <ul>
          <li>Your previous verification documents have been removed</li>
          <li>Please upload new, clear verification documents</li>
          <li>Ensure all documents are valid and clearly visible</li>
          <li>You can resubmit your verification at any time</li>
        </ul>
      </div>
      
      <div class="alert alert-info">
        <h4>How to resubmit:</h4>
        <ol>
          <li>Log into your Bribank account</li>
          <li>Go to your profile settings</li>
          <li>Upload new verification documents (Selfie, ID Front, ID Back)</li>
          <li>Submit for review</li>
        </ol>
      </div>
    `;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Account Verification ${statusText.charAt(0).toUpperCase() + statusText.slice(1)}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: ${statusColor}; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .status-box { background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${statusColor}; }
          .footer { text-align: center; margin-top: 30px; color: #6c757d; font-size: 14px; }
          .alert { padding: 15px; margin: 15px 0; border-radius: 4px; }
          .alert-warning { background-color: #fff3cd; border: 1px solid #ffeaa7; color: #856404; }
          .alert-info { background-color: #d1ecf1; border: 1px solid #bee5eb; color: #0c5460; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${statusIcon} Account Verification ${statusText.charAt(0).toUpperCase() + statusText.slice(1)}</h1>
          </div>
          
          <div class="content">
            <p>Dear ${firstName},</p>
            
            <div class="status-box">
              <h3>Your account verification has been <strong>${statusText}</strong></h3>
              ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
            </div>
            
            ${isApproved ? `
              <p>🎉 Congratulations! Your account has been successfully verified. You can now access all features of Bribank.</p>
              <p>If you have any questions, please don't hesitate to contact our support team.</p>
            ` : rejectionContent}
            
            <p>Thank you for choosing Bribank!</p>
          </div>
          
          <div class="footer">
            <p>This is an automated message from Bribank. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
} 