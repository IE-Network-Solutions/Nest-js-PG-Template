import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Team } from '../teams/team.entity';
import { TeamService } from '../teams/team.service';
import { TeamMemberService } from './team-member.service';
import { TeamMember } from './team-member.entity';

describe('TeamMemberService', () => {
  let service: TeamMemberService;
  let repository: jest.Mocked<
    Pick<
      Repository<TeamMember>,
      'create' | 'save' | 'find' | 'findOne' | 'softRemove'
    >
  >;
  let teamService: jest.Mocked<Pick<TeamService, 'findOne'>>;

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      softRemove: jest.fn(),
    };
    const mockTeamService = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeamMemberService,
        { provide: getRepositoryToken(TeamMember), useValue: mockRepository },
        { provide: TeamService, useValue: mockTeamService },
      ],
    }).compile();

    service = module.get(TeamMemberService);
    repository = module.get(getRepositoryToken(TeamMember));
    teamService = module.get(TeamService);
  });

  it('create should verify team then persist member', async () => {
    const dto = {
      teamId: '22222222-2222-2222-2222-222222222222',
      userId: '33333333-3333-3333-3333-333333333333',
      role: 'member',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const entity = {
      tenantId,
      teamId: dto.teamId,
      userId: dto.userId,
      role: dto.role,
      joinedAt: new Date('2020-01-01'),
    } as TeamMember;
    const saved = {
      id: '44444444-4444-4444-4444-444444444444',
      ...entity,
    } as TeamMember;
    teamService.findOne.mockResolvedValue({ id: dto.teamId } as Team);
    repository.create.mockReturnValue(entity);
    repository.save.mockResolvedValue(saved);

    const result = await service.create(
      { ...dto, joinedAt: '2020-01-01T00:00:00.000Z' },
      tenantId,
    );

    expect(teamService.findOne).toHaveBeenCalledWith(dto.teamId, tenantId);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        tenantId,
        teamId: dto.teamId,
        userId: dto.userId,
        role: dto.role,
        joinedAt: new Date('2020-01-01T00:00:00.000Z'),
      }),
    );
    expect(repository.save).toHaveBeenCalledWith(entity);
    expect(result).toBe(saved);
  });

  it('findAllByTeam should load members after team check', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const teamId = '22222222-2222-2222-2222-222222222222';
    const members = [
      { id: '44444444-4444-4444-4444-444444444444' } as TeamMember,
    ];
    teamService.findOne.mockResolvedValue({ id: teamId } as Team);
    repository.find.mockResolvedValue(members);

    const result = await service.findAllByTeam(tenantId, teamId);

    expect(teamService.findOne).toHaveBeenCalledWith(teamId, tenantId);
    expect(repository.find).toHaveBeenCalledWith({
      where: { tenantId, teamId },
      order: { joinedAt: 'DESC' },
    });
    expect(result).toBe(members);
  });

  it('findOne should throw when missing', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.findOne('44444444-4444-4444-4444-444444444444'),
    ).rejects.toThrow(NotFoundException);
  });

  it('update should apply changes', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    const existing = {
      id,
      tenantId: '11111111-1111-1111-1111-111111111111',
      teamId: '22222222-2222-2222-2222-222222222222',
      userId: '33333333-3333-3333-3333-333333333333',
      role: 'member',
      joinedAt: new Date('2020-01-01'),
    } as TeamMember;
    repository.findOne.mockResolvedValue(existing);
    repository.save.mockImplementation(async (m: TeamMember) => m);

    const result = await service.update(id, {
      role: 'admin',
      joinedAt: '2021-06-15T00:00:00.000Z',
    });

    expect(result.role).toEqual('admin');
    expect(result.joinedAt).toEqual(new Date('2021-06-15T00:00:00.000Z'));
    expect(repository.save).toHaveBeenCalledWith(existing);
  });

  it('remove should soft-remove', async () => {
    const member = { id: '44444444-4444-4444-4444-444444444444' } as TeamMember;
    repository.findOne.mockResolvedValue(member);
    repository.softRemove.mockResolvedValue(member);

    await service.remove(member.id);

    expect(repository.softRemove).toHaveBeenCalledWith(member);
  });
});
