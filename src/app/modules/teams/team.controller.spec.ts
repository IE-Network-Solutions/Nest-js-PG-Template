import { Test, TestingModule } from '@nestjs/testing';
import { TeamController } from './team.controller';
import { TeamService } from './team.service';
import { Team } from './team.entity';

describe('TeamController', () => {
  let controller: TeamController;
  let teamService: jest.Mocked<
    Pick<
      TeamService,
      'create' | 'findAllByTenant' | 'findOne' | 'update' | 'remove'
    >
  >;

  beforeEach(async () => {
    const mockTeamService = {
      create: jest.fn(),
      findAllByTenant: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamController],
      providers: [{ provide: TeamService, useValue: mockTeamService }],
    }).compile();

    controller = module.get(TeamController);
    teamService = module.get(TeamService);
  });

  it('create should delegate to TeamService.create', async () => {
    const dto = {
      name: 'Alpha',
      createdBy: '22222222-2222-2222-2222-222222222222',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const team = {
      id: '33333333-3333-3333-3333-333333333333',
      tenantId,
      ...dto,
    } as Team;
    teamService.create.mockResolvedValue(team);

    const result = await controller.create(dto, tenantId);

    expect(teamService.create).toHaveBeenCalledWith(dto, tenantId);
    expect(result).toBe(team);
  });

  it('findAll should delegate to TeamService.findAllByTenant', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const teams = [{ id: '33333333-3333-3333-3333-333333333333' } as Team];
    teamService.findAllByTenant.mockResolvedValue(teams);

    const result = await controller.findAll({}, tenantId);

    expect(teamService.findAllByTenant).toHaveBeenCalledWith(tenantId);
    expect(result).toBe(teams);
  });

  it('findOne should delegate to TeamService.findOne', async () => {
    const id = '33333333-3333-3333-3333-333333333333';
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const team = { id } as Team;
    teamService.findOne.mockResolvedValue(team);

    const result = await controller.findOne(id, {}, tenantId);

    expect(teamService.findOne).toHaveBeenCalledWith(id, tenantId);
    expect(result).toBe(team);
  });

  it('update should delegate to TeamService.update', async () => {
    const id = '33333333-3333-3333-3333-333333333333';
    const dto = { name: 'Beta' };
    const team = { id, name: 'Beta' } as Team;
    teamService.update.mockResolvedValue(team);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    const result = await controller.update(id, dto, {}, tenantId);

    expect(teamService.update).toHaveBeenCalledWith(id, dto, tenantId);
    expect(result).toBe(team);
  });

  it('remove should delegate to TeamService.remove', async () => {
    const id = '33333333-3333-3333-3333-333333333333';
    teamService.remove.mockResolvedValue(undefined);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    await controller.remove(id, {}, tenantId);

    expect(teamService.remove).toHaveBeenCalledWith(id, tenantId);
  });
});
