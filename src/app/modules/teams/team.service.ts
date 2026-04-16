import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { Team } from './team.entity';

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
  ) {}

  async create(dto: CreateTeamDto, tenantId: string): Promise<Team> {
    const team = this.teamRepository.create({
      tenantId,
      name: dto.name,
      createdBy: dto.createdBy,
    });
    return this.teamRepository.save(team);
  }

  async findAllByTenant(tenantId: string): Promise<Team[]> {
    return this.teamRepository.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, tenantId?: string): Promise<Team> {
    const where: { id: string; tenantId?: string } = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    const team = await this.teamRepository.findOne({ where });
    if (!team) {
      throw new NotFoundException(`Team ${id} not found`);
    }
    return team;
  }

  async update(
    id: string,
    dto: UpdateTeamDto,
    tenantId?: string,
  ): Promise<Team> {
    const team = await this.findOne(id, tenantId);
    if (dto.name !== undefined) {
      team.name = dto.name;
    }
    return this.teamRepository.save(team);
  }

  async remove(id: string, tenantId?: string): Promise<void> {
    const team = await this.findOne(id, tenantId);
    await this.teamRepository.softRemove(team);
  }
}
