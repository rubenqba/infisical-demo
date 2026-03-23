import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ConfigurationService } from '@/configuration/configuration.service';

@Controller()
export class AppController {
  constructor(private readonly configuration: ConfigurationService) {}

  @Get()
  async getSecrets(@Query('tags') tags?: string) {
    const tagArray = tags ? tags.split(',') : undefined;
    return await this.configuration.getAllSecrets(tagArray);
  }

  @Get(':id')
  async getSecret(@Param('id') id: string) {
    return await this.configuration.get(id);
  }

  @Post('encrypt')
  async encryptValue(@Body() body: unknown) {
    const encryptedValue = await this.configuration.encrypt(body);
    return encryptedValue;
  }

  @Post('decrypt')
  async decryptValue(@Body() body: { ciphertext: string }) {
    const decryptedValue = await this.configuration.decrypt(body.ciphertext);
    return decryptedValue;
  }
}
