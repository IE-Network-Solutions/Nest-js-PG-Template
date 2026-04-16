import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamService } from '../teams/team.service';
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto';
import { TeamMember } from './team-member.entity';

@Injectable()
export class TeamMemberService {
  constructor(
    @InjectRepository(TeamMember)
    private readonly teamMemberRepository: Repository<TeamMember>,
    private readonly teamService: TeamService,
  ) {}

  async create(
    dto: CreateTeamMemberDto,
    tenantId: string,
  ): Promise<TeamMember> {
    await this.teamService.findOne(dto.teamId, tenantId);
    const joinedAt = dto.joinedAt ? new Date(dto.joinedAt) : new Date();
    const member = this.teamMemberRepository.create({
      tenantId,
      teamId: dto.teamId,
      userId: dto.userId,
      role: dto.role,
      joinedAt,
    });
    return this.teamMemberRepository.save(member);
  }

  async findAllByTeam(tenantId: string, teamId: string): Promise<TeamMember[]> {
    await this.teamService.findOne(teamId, tenantId);
    return this.teamMemberRepository.find({
      where: { tenantId, teamId },
      order: { joinedAt: 'DESC' },
    });
  }

  async findOne(id: string, tenantId?: string): Promise<TeamMember> {
    const where: { id: string; tenantId?: string } = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    const member = await this.teamMemberRepository.findOne({ where });
    if (!member) {
      throw new NotFoundException(`Team member ${id} not found`);
    }
    return member;
  }

  async update(
    id: string,
    dto: UpdateTeamMemberDto,
    tenantId?: string,
  ): Promise<TeamMember> {
    const member = await this.findOne(id, tenantId);
    if (dto.role !== undefined) {
      member.role = dto.role;
    }
    if (dto.joinedAt !== undefined) {
      member.joinedAt = new Date(dto.joinedAt);
    }
    return this.teamMemberRepository.save(member);
  }

  async remove(id: string, tenantId?: string): Promise<void> {
    const member = await this.findOne(id, tenantId);
    await this.teamMemberRepository.softRemove(member);
  }
}
