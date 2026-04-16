import {
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpaceService } from '../spaces/space.service';
import { CreateSpaceMemberDto } from './dto/create-space-member.dto';
import { UpdateSpaceMemberDto } from './dto/update-space-member.dto';
import { SpaceMember } from './space-member.entity';

@Injectable()
export class SpaceMemberService {
  constructor(
    @InjectRepository(SpaceMember)
    private readonly spaceMemberRepository: Repository<SpaceMember>,
    @Inject(forwardRef(() => SpaceService))
    private readonly spaceService: SpaceService,
  ) {}

  async create(
    dto: CreateSpaceMemberDto,
    tenantId: string,
  ): Promise<SpaceMember> {
    await this.spaceService.findOne(dto.spaceId, tenantId);
    const joinedAt = dto.joinedAt ? new Date(dto.joinedAt) : new Date();
    const member = this.spaceMemberRepository.create({
      tenantId,
      spaceId: dto.spaceId,
      userId: dto.userId,
      role: dto.role,
      joinedAt,
    });
    return this.spaceMemberRepository.save(member);
  }

  async findAllBySpace(
    tenantId: string,
    spaceId: string,
  ): Promise<SpaceMember[]> {
    await this.spaceService.findOne(spaceId, tenantId);
    return this.spaceMemberRepository.find({
      where: { tenantId, spaceId },
      order: { joinedAt: 'DESC' },
    });
  }

  async findOne(id: string, tenantId?: string): Promise<SpaceMember> {
    const where: { id: string; tenantId?: string } = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    const member = await this.spaceMemberRepository.findOne({ where });
    if (!member) {
      throw new NotFoundException(`Space member ${id} not found`);
    }
    return member;
  }

  async update(
    id: string,
    dto: UpdateSpaceMemberDto,
    tenantId?: string,
  ): Promise<SpaceMember> {
    const member = await this.findOne(id, tenantId);
    if (dto.role !== undefined) {
      member.role = dto.role;
    }
    if (dto.joinedAt !== undefined) {
      member.joinedAt = new Date(dto.joinedAt);
    }
    return this.spaceMemberRepository.save(member);
  }

  async remove(id: string, tenantId?: string): Promise<void> {
    const member = await this.findOne(id, tenantId);
    await this.spaceMemberRepository.softRemove(member);
  }
}
