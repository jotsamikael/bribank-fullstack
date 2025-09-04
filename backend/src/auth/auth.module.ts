import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../user/user.entity';
import { Passport } from 'passport';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RolesGuard } from './guards/roles-guard';
import { EventsModule } from 'src/events/events.module';
import { UserModule } from 'src/user/user.module';
import { UserActivationModule } from 'src/user-activation/user-activation.module';
import { RoleModule } from 'src/role/role.module';
import { FileUploadModule } from 'src/file-upload/file-upload.module';
import { AuthDeviceController } from './auth-device.controller';
import { EnrolmentVerificationAuditModule } from 'src/enrolment-verification-audit/enrolment-verification-audit.module';

@Module({
  imports:[
    //events module
    EventsModule,

    //this will make the post repository available in the current scope
    TypeOrmModule.forFeature([UserEntity]),

    //passport module
    PassportModule,

    //configure jwt
    JwtModule.register({}),
    UserModule,
    UserActivationModule,
    RoleModule,
    FileUploadModule,
    EnrolmentVerificationAuditModule
  ],
  controllers: [AuthController,AuthDeviceController],
  providers: [AuthService, JwtStrategy, RolesGuard], //jwt strategy, roles guard
  exports: [AuthService] //role -> guard
})
export class AuthModule {}
