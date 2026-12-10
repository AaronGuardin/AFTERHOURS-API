import { Module } from '@nestjs/common';
import { BeatsService } from './beats.service.js';
import { BeatsController } from './beats.controller.js';

@Module({
  controllers: [BeatsController],
  providers: [BeatsService],
})
export class BeatsModule {}
