import { Module } from '@nestjs/common';
import { CONFIGURATION_MODULE_OPTIONS } from '@/configuration/configuration.token';
import { ConfigService } from '@nestjs/config';
import { ConfigurationService } from '@/configuration/configuration.service';

@Module({
  providers: [
    {
      provide: CONFIGURATION_MODULE_OPTIONS,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          infisicalClientId: config.get<string>('INFISICAL_CLIENT_ID'),
          infisicalClientSecret: config.get<string>('INFISICAL_CLIENT_SECRET'),
          infisicalEnvironment: config.get<string>('INFISICAL_ENVIRONMENT'),
          infisicalConfigProjectId: config.get<string>('INFISICAL_CONFIG_PROJECT_ID'),
          infisicalKMSKeyId: config.get<string>('INFISICAL_KMS_KEY_ID'),
        };
      },
    },
    ConfigurationService,
  ],
  exports: [ConfigurationService],
})
export class ConfigurationModule {}
