import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TeamService } from './team.service';
import { Team } from './team.entity';

describe('TeamService', () => {
  let service: TeamService;
  let repository: jest.Mocked<
    Pick<
      Repository<Team>,
      'create' | 'save' | 'find' | 'findOne' | 'softRemove'
    >
  >;

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      softRemove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeamService,
        { provide: getRepositoryToken(Team), useValue: mockRepository },
      ],
    }).compile();

    service = module.get(TeamService);
    repository = module.get(getRepositoryToken(Team));
  });

  it('create should persist a team', async () => {
    const dto = {
      name: 'Alpha',
      createdBy: '22222222-2222-2222-2222-222222222222',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const entity = { tenantId, ...dto } as Team;
    const saved = {
      id: '33333333-3333-3333-3333-333333333333',
      tenantId,
      ...dto,
    } as Team;
    repository.create.mockReturnValue(entity);
    repository.save.mockResolvedValue(saved);

    const result = await service.create(dto, tenantId);

    expect(repository.create).toHaveBeenCalledWith({
      tenantId,
      name: dto.name,
      createdBy: dto.createdBy,
    });
    expect(repository.save).toHaveBeenCalledWith(entity);
    expect(result).toBe(saved);
  });

  it('findAllByTenant should return teams for tenant', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const teams = [{ id: '33333333-3333-3333-3333-333333333333' } as Team];
    repository.find.mockResolvedValue(teams);

    const result = await service.findAllByTenant(tenantId);

    expect(repository.find).toHaveBeenCalledWith({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });
    expect(result).toBe(teams);
  });

  it('findOne should throw when missing', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.findOne('33333333-3333-3333-3333-333333333333'),
    ).rejects.toThrow(NotFoundException);
  });

  it('findOne should return team when present', async () => {
    const team = { id: '33333333-3333-3333-3333-333333333333' } as Team;
    repository.findOne.mockResolvedValue(team);

    const result = await service.findOne(
      team.id,
      '11111111-1111-1111-1111-111111111111',
    );

    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id: team.id, tenantId: '11111111-1111-1111-1111-111111111111' },
    });
    expect(result).toBe(team);
  });

  it('update should apply name changes', async () => {
    const id = '33333333-3333-3333-3333-333333333333';
    const existing = {
      id,
      tenantId: '11111111-1111-1111-1111-111111111111',
      name: 'Alpha',
      createdBy: '22222222-2222-2222-2222-222222222222',
    } as Team;
    repository.findOne.mockResolvedValue(existing);
    repository.save.mockImplementation(async (t: Team) => t);

    const result = await service.update(id, { name: 'Beta' });

    expect(result.name).toEqual('Beta');
    expect(repository.save).toHaveBeenCalledWith(existing);
  });

  it('remove should soft-remove', async () => {
    const team = { id: '33333333-3333-3333-3333-333333333333' } as Team;
    repository.findOne.mockResolvedValue(team);
    repository.softRemove.mockResolvedValue(team);

    await service.remove(team.id);

    expect(repository.softRemove).toHaveBeenCalledWith(team);
  });
});
