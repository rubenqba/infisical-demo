import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from '@/app.controller';
import { ConfigurationService } from '@/configuration/configuration.service';
import { vi, describe, it, expect, beforeEach } from 'vitest';

const mockConfigurationService = {
  getAllSecrets: vi.fn(),
  get: vi.fn(),
  encrypt: vi.fn(),
  decrypt: vi.fn(),
};

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    vi.clearAllMocks();

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: ConfigurationService,
          useValue: mockConfigurationService,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('getSecrets', () => {
    it('should return all secrets when no tags provided', async () => {
      const secrets = [
        { key: 'DB_HOST', value: 'localhost' },
        { key: 'DB_PORT', value: '5432' },
      ];
      mockConfigurationService.getAllSecrets.mockResolvedValue(secrets);

      const result = await appController.getSecrets();

      expect(mockConfigurationService.getAllSecrets).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(secrets);
    });

    it('should pass tag array when tags query param provided', async () => {
      const secrets = [{ key: 'API_KEY', value: 'secret' }];
      mockConfigurationService.getAllSecrets.mockResolvedValue(secrets);

      const result = await appController.getSecrets('tag1,tag2');

      expect(mockConfigurationService.getAllSecrets).toHaveBeenCalledWith(['tag1', 'tag2']);
      expect(result).toEqual(secrets);
    });
  });

  describe('getSecret', () => {
    it('should return a single secret by id', async () => {
      const secret = { key: 'DB_HOST', value: 'localhost' };
      mockConfigurationService.get.mockResolvedValue(secret);

      const result = await appController.getSecret('DB_HOST');

      expect(mockConfigurationService.get).toHaveBeenCalledWith('DB_HOST');
      expect(result).toEqual(secret);
    });

    it('should return null when secret not found', async () => {
      mockConfigurationService.get.mockResolvedValue(null);

      const result = await appController.getSecret('NONEXISTENT');

      expect(result).toBeNull();
    });
  });

  describe('encryptValue', () => {
    it('should return encrypted value', async () => {
      const encrypted = { ciphertext: 'abc123==' };
      mockConfigurationService.encrypt.mockResolvedValue(encrypted);

      const result = await appController.encryptValue({ secret: 'my-value' });

      expect(mockConfigurationService.encrypt).toHaveBeenCalledWith({ secret: 'my-value' });
      expect(result).toEqual(encrypted);
    });
  });

  describe('decryptValue', () => {
    it('should return decrypted value', async () => {
      const decrypted = { secret: 'my-value' };
      mockConfigurationService.decrypt.mockResolvedValue(decrypted);

      const result = await appController.decryptValue({ ciphertext: 'abc123==' });

      expect(mockConfigurationService.decrypt).toHaveBeenCalledWith('abc123==');
      expect(result).toEqual(decrypted);
    });
  });
});
