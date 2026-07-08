import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AcmePayAuthService } from './acmepay-auth.service';
import { acmepayConfig } from './acmepay.config';
import { AcmePayRequesterService } from './acmepay-requester.service';

@Module({
  imports: [HttpModule, ConfigModule.forFeature(acmepayConfig)],
  providers: [AcmePayAuthService, AcmePayRequesterService],
  exports: [AcmePayRequesterService],
})
export class AcmePayModule {}
