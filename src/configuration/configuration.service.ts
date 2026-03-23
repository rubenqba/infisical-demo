import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CONFIGURATION_MODULE_OPTIONS } from '@/configuration/configuration.token';
import { InfisicalSDK } from '@infisical/sdk';
import type { ConfigurationModuleOptions } from '@/configuration/configuration.options';

export type SecretRecord = {
  key: string;
  value: string;
};

@Injectable()
export class ConfigurationService implements OnModuleInit {
  private readonly log = new Logger(ConfigurationService.name);
  private readonly client: InfisicalSDK;

  constructor(@Inject(CONFIGURATION_MODULE_OPTIONS) private readonly options: ConfigurationModuleOptions) {
    this.client = new InfisicalSDK({});
  }

  async onModuleInit() {
    try {
      await this.client.auth().universalAuth.login({
        clientId: this.options.infisicalClientId,
        clientSecret: this.options.infisicalClientSecret,
      });
    } catch (error) {
      this.log.error('Failed to authenticate with Infisical', error);
      throw error;
    }
  }

  async get(key: string): Promise<SecretRecord | null> {
    try {
      const secret = await this.client.secrets().getSecret({
        projectId: this.options.infisicalConfigProjectId,
        environment: this.options.infisicalEnvironment,
        secretName: key,
        expandSecretReferences: true,
      });
      return secret ? { key: secret.secretKey, value: secret.secretValue } : null;
    } catch (error) {
      this.log.error(`Failed to retrieve secret for key: ${key}`, error);
      return null;
    }
  }

  async getAllSecrets(slugs?: string[]): Promise<SecretRecord[]> {
    try {
      const secrets = await this.client.secrets().listSecrets({
        projectId: this.options.infisicalConfigProjectId,
        environment: this.options.infisicalEnvironment,
        expandSecretReferences: true,
        tagSlugs: slugs,
      });
      return secrets.secrets.map((secret) => ({
        key: secret.secretKey,
        value: secret.secretValue,
      }));
    } catch (error) {
      this.log.error('Failed to retrieve all secrets', error);
      return [];
    }
  }

  async encrypt(value: unknown) {
    try {
      if (!this.options.infisicalKMSKeyId) {
        throw new Error('No KMS key configured for encryption');
      }
      const base64Value = Buffer.from(JSON.stringify(value), 'utf8').toString('base64');

      const encrypted = await this.client.kms().encryption().encrypt({
        keyId: this.options.infisicalKMSKeyId,
        plaintext: base64Value,
      });
      return encrypted;
    } catch (error) {
      this.log.error('Failed to encrypt value', error);
      throw error;
    }
  }

  async decrypt(ciphertext: string): Promise<unknown> {
    try {
      if (!this.options.infisicalKMSKeyId) {
        throw new Error('No KMS key configured for decryption');
      }
      const decrypted = await this.client.kms().encryption().decrypt({
        keyId: this.options.infisicalKMSKeyId,
        ciphertext,
      });
      return JSON.parse(Buffer.from(decrypted, 'base64').toString('utf8'));
    } catch (error) {
      this.log.error('Failed to decrypt value', error);
      throw error;
    }
  }
}
