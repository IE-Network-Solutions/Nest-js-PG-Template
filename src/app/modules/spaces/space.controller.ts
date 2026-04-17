import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';
import { Space } from './space.entity';
import { SpaceService } from './space.service';

@ApiTags('spaces')
@Controller('spaces')
export class SpaceController {
  constructor(private readonly spaceService: SpaceService) {}

  @Post()
  @ApiOperation({ summary: 'Create a space' })
  create(
    @Body() dto: CreateSpaceDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Space> {
    if (!tenantId) {
      throw new BadRequestException('tenantId header is required');
    }
    return this.spaceService.create(dto, tenantId);
  }

  @Get()
  @ApiOperation({ summary: 'List spaces for a tenant' })
  findAll(@Headers('tenantId') tenantId?: string): Promise<Space[]> {
    if (!tenantId) {
      throw new BadRequestException('tenantId header is required');
    }
    return this.spaceService.findAllByTenant(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a space by id' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Space> {
    return this.spaceService.findOne(id, tenantId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a space' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSpaceDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Space> {
    return this.spaceService.update(id, dto, tenantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a space' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('tenantId') tenantId?: string,
  ): Promise<void> {
    return this.spaceService.remove(id, tenantId);
  }
}
