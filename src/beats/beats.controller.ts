import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BeatsService } from './beats.service.js';
import { CreateBeatDto } from './dto/create-beat.dto.js';
import { UpdateBeatDto } from './dto/update-beat.dto.js';

@Controller('beats')
export class BeatsController {
  constructor(private readonly beatsService: BeatsService) {}

  @Post()
  create(@Body() createBeatDto: CreateBeatDto) {
    return this.beatsService.create(createBeatDto);
  }

  @Get()
  findAll() {
    return this.beatsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.beatsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBeatDto: UpdateBeatDto) {
    return this.beatsService.update(+id, updateBeatDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.beatsService.remove(+id);
  }
}
