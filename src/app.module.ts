import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { ConfigurationModule } from '@/configuration/configuration.module';
import { ConfigModule } from '@nestjs/config';
import z from 'zod';

const EnvSchema = z.object({
  INFISICAL_CLIENT_ID: z.string(),
  INFISICAL_CLIENT_SECRET: z.string(),
  INFISICAL_ENVIRONMENT: z.enum(['dev', 'prod']).default('dev'),
  INFISICAL_CONFIG_PROJECT_ID: z.string(),
  INFISICAL_KMS_KEY_ID: z.string(),
});

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
      validate: (config) => {
        const result = EnvSchema.safeParse(config);
        if (!result.success) {
          throw new Error(`Invalid environment variables: ${result.error.message}`);
        }
        return result.data;
      },
    }),
    ConfigurationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
