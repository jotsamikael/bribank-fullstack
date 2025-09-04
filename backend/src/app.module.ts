import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';
import { UserModule } from './user/user.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as joi from 'joi'
import appConfig from './config/appConfig';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UserEntity } from './user/user.entity';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { EventsModule } from './events/events.module';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { RoleModule } from './role/role.module';
import { UserRoleEntity } from './role/userRole.entity';
import { UserActivationModule } from './user-activation/user-activation.module';
import { UploadedFileModule } from './uploaded-file/uploaded-file.module';
import { UserActivationEntity } from './user-activation/user-activation.entity';
import { UploadedFileEntity } from './uploaded-file/uploaded-file.entity';
import { EmailModule } from './email/email.module';
import { FileUploadModule } from './file-upload/file-upload.module';
import { DeviceModule } from './device/device.module';
import { EnrolmentModule } from './enrolment/enrolment.module';
import { EnrolmentEntity } from './enrolment/entities/enrolment.entity';
import { DeviceEntity } from './device/entities/device.entity';
import { EnrolmentVerificationAuditModule } from './enrolment-verification-audit/enrolment-verification-audit.module';
import { EnrolmentVerificationAuditEntity } from './enrolment-verification-audit/enrolment-verification-audit.entity';

@Module({
  imports: [
    EmailModule,
    // Configuration Module - Load first
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: joi.object({
        DB_HOST: joi.string().default('localhost'),
        DB_PORT: joi.number().default(3306),
        DB_USERNAME: joi.string().required(),
        DB_PASSWORD: joi.string().allow('').default(''),
        DB_DATABASE: joi.string().required(),
        PORT: joi.number().default(3000),
        NODE_ENV: joi.string().valid('development', 'production', 'test').default('development'),
      }),
      load: [appConfig]
    }),
    //Caching
    CacheModule.register({
      isGlobal: true,
      ttl: 30000,
      max: 100
    }),
    //Rate limiting
    ThrottlerModule.forRoot([
      {ttl: 60000,
        limit:5
      }
    ]),
    //ORM - Use ConfigService to get environment variables
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        entities: [ 
          UserEntity,
           UserRoleEntity, 
           EnrolmentEntity,
           DeviceEntity,
           UserActivationEntity,
          UploadedFileEntity, 
          EnrolmentVerificationAuditEntity,
          
        ],
        synchronize: configService.get<string>('NODE_ENV') === 'development', // Only in dev mode
        logging: configService.get<string>('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    UserModule, AuthModule, EnrolmentVerificationAuditModule, FileUploadModule, EventsModule, EnrolmentModule, DeviceModule  ,RoleModule,  UserActivationModule, UploadedFileModule, EmailModule,  EnrolmentModule
  ],
  controllers: [AppController, UserController],
  providers: [AppService],
})
export class AppModule implements NestModule{
  configure(consumer: MiddlewareConsumer) {
   // Apply middleware for all routes
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
