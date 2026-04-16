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
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateChannelDto } from './dto/create-channel.dto';
import { ListChannelsQueryDto } from './dto/list-channels-query.dto';
import { UpdateChannelDto } from './dto/update-channel.dto';
import { Channel } from './channel.entity';
import { ChannelService } from './channel.service';

@ApiTags('channels')
@Controller('channels')
export class ChannelController {
  constructor(private readonly channelService: ChannelService) {}

  @Post()
  @ApiOperation({ summary: 'Create a channel' })
  create(
    @Body() dto: CreateChannelDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Channel> {
    if (!tenantId) {
      throw new BadRequestException('tenantId header is required');
    }
    return this.channelService.create(dto, tenantId);
  }

  @Get()
  @ApiOperation({ summary: 'List channels for a space within a tenant' })
  findAll(
    @Query() query: ListChannelsQueryDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Channel[]> {
    if (!tenantId) {
      throw new BadRequestException('tenantId header is required');
    }
    return this.channelService.findAllBySpace(tenantId, query.spaceId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a channel by id' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Channel> {
    return this.channelService.findOne(id, tenantId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a channel' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateChannelDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Channel> {
    return this.channelService.update(id, dto, tenantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a channel' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: UpdateChannelDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<void> {
    return this.channelService.remove(id, tenantId, query.deletedBy);
  }
}
