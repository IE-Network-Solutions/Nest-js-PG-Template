import {
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpaceMemberService } from '../space-members/space-member.service';
import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';
import { Space } from './space.entity';

@Injectable()
export class SpaceService {
  constructor(
    @InjectRepository(Space)
    private readonly spaceRepository: Repository<Space>,
    @Inject(forwardRef(() => SpaceMemberService))
    private readonly spaceMemberService: SpaceMemberService,
  ) {}

  async create(dto: CreateSpaceDto, tenantId: string): Promise<Space> {
    const space = this.spaceRepository.create({
      tenantId,
      name: dto.name,
      type: dto.type,
      color: dto.color,
      createdBy: dto.createdBy,
    });
    const saved = await this.spaceRepository.save(space);
    if (dto.type === 'private') {
      await this.spaceMemberService.create(
        {
          spaceId: saved.id,
          userId: dto.createdBy,
          role: 'owner',
        },
        tenantId,
      );
      const inviteeIds = Array.from(new Set(dto.memberIds ?? [])).filter(
        (userId) => userId !== dto.createdBy,
      );
      for (const userId of inviteeIds) {
        await this.spaceMemberService.create(
          {
            spaceId: saved.id,
            userId,
            role: 'member',
          },
          tenantId,
        );
      }
    }
    return saved;
  }

  async findAllByTenant(tenantId: string): Promise<Space[]> {
    return this.spaceRepository.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
      relations: ['channels', 'members'],
    });
  }

  async findOne(id: string, tenantId?: string): Promise<Space> {
    const where: { id: string; tenantId?: string } = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    const space = await this.spaceRepository.findOne({
      where,
      relations: ['channels', 'members'],
    });
    if (!space) {
      throw new NotFoundException(`Space ${id} not found`);
    }
    return space;
  }

  async update(
    id: string,
    dto: UpdateSpaceDto,
    tenantId?: string,
  ): Promise<Space> {
    const space = await this.findOne(id, tenantId);
    if (dto.name !== undefined) {
      space.name = dto.name;
    }
    if (dto.type !== undefined) {
      space.type = dto.type;
    }
    if (dto.color !== undefined) {
      space.color = dto.color;
    }
    return this.spaceRepository.save(space);
  }

  async remove(id: string, tenantId?: string): Promise<void> {
    const space = await this.findOne(id, tenantId);
    await this.spaceRepository.softRemove(space);
  }
}
