import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpaceService } from '../spaces/space.service';
import { CreateChannelDto } from './dto/create-channel.dto';
import { UpdateChannelDto } from './dto/update-channel.dto';
import { Channel } from './channel.entity';

@Injectable()
export class ChannelService {
  constructor(
    @InjectRepository(Channel)
    private readonly channelRepository: Repository<Channel>,
    private readonly spaceService: SpaceService,
  ) {}

  async create(dto: CreateChannelDto, tenantId: string): Promise<Channel> {
    await this.spaceService.findOne(dto.spaceId, tenantId);

    const channel = this.channelRepository.create({
      tenantId,
      name: dto.name,
      description: dto.description,
      type: dto.type,
      layout: dto.layout,
      spaceId: dto.spaceId,
      createdBy: dto.createdBy,
    });

    return this.channelRepository.save(channel);
  }

  async findAllBySpace(tenantId: string, spaceId: string): Promise<Channel[]> {
    await this.spaceService.findOne(spaceId, tenantId);

    return this.channelRepository.find({
      where: { tenantId, spaceId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, tenantId?: string): Promise<Channel> {
    const where: { id: string; tenantId?: string } = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }

    const channel = await this.channelRepository.findOne({ where });
    if (!channel) {
      throw new NotFoundException(`Channel ${id} not found`);
    }

    return channel;
  }

  async update(
    id: string,
    dto: UpdateChannelDto,
    tenantId?: string,
  ): Promise<Channel> {
    const channel = await this.findOne(id, tenantId);

    if (dto.name !== undefined) {
      channel.name = dto.name;
    }
    if (dto.description !== undefined) {
      channel.description = dto.description;
    }
    if (dto.type !== undefined) {
      channel.type = dto.type;
    }
    if (dto.layout !== undefined) {
      channel.layout = dto.layout;
    }
    if (dto.updatedBy !== undefined) {
      channel.updatedBy = dto.updatedBy;
    }
    if (dto.deletedBy !== undefined) {
      channel.deletedBy = dto.deletedBy;
    }

    return this.channelRepository.save(channel);
  }

  async remove(
    id: string,
    tenantId?: string,
    deletedBy?: string,
  ): Promise<void> {
    const channel = await this.findOne(id, tenantId);
    if (deletedBy) {
      channel.deletedBy = deletedBy;
      await this.channelRepository.save(channel);
    }
    await this.channelRepository.softRemove(channel);
  }
}
