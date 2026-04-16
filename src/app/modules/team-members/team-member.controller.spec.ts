import { Test, TestingModule } from '@nestjs/testing';
import { TeamMemberController } from './team-member.controller';
import { TeamMemberService } from './team-member.service';
import { TeamMember } from './team-member.entity';

describe('TeamMemberController', () => {
  let controller: TeamMemberController;
  let teamMemberService: jest.Mocked<
    Pick<
      TeamMemberService,
      'create' | 'findAllByTeam' | 'findOne' | 'update' | 'remove'
    >
  >;

  beforeEach(async () => {
    const mockService = {
      create: jest.fn(),
      findAllByTeam: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamMemberController],
      providers: [{ provide: TeamMemberService, useValue: mockService }],
    }).compile();

    controller = module.get(TeamMemberController);
    teamMemberService = module.get(TeamMemberService);
  });

  it('create should delegate to TeamMemberService.create', async () => {
    const dto = {
      teamId: '22222222-2222-2222-2222-222222222222',
      userId: '33333333-3333-3333-3333-333333333333',
      role: 'member',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const member = {
      id: '44444444-4444-4444-4444-444444444444',
      tenantId,
      ...dto,
    } as TeamMember;
    teamMemberService.create.mockResolvedValue(member);

    const result = await controller.create(dto, tenantId);

    expect(teamMemberService.create).toHaveBeenCalledWith(dto, tenantId);
    expect(result).toBe(member);
  });

  it('findAll should delegate to TeamMemberService.findAllByTeam', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const teamId = '22222222-2222-2222-2222-222222222222';
    const members = [
      { id: '44444444-4444-4444-4444-444444444444' } as TeamMember,
    ];
    teamMemberService.findAllByTeam.mockResolvedValue(members);

    const result = await controller.findAll({ teamId }, tenantId);

    expect(teamMemberService.findAllByTeam).toHaveBeenCalledWith(
      tenantId,
      teamId,
    );
    expect(result).toBe(members);
  });

  it('findOne should delegate to TeamMemberService.findOne', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const member = { id } as TeamMember;
    teamMemberService.findOne.mockResolvedValue(member);

    const result = await controller.findOne(id, {}, tenantId);

    expect(teamMemberService.findOne).toHaveBeenCalledWith(id, tenantId);
    expect(result).toBe(member);
  });

  it('update should delegate to TeamMemberService.update', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    const dto = { role: 'admin' };
    const member = { id, role: 'admin' } as TeamMember;
    teamMemberService.update.mockResolvedValue(member);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    const result = await controller.update(id, dto, {}, tenantId);

    expect(teamMemberService.update).toHaveBeenCalledWith(id, dto, tenantId);
    expect(result).toBe(member);
  });

  it('remove should delegate to TeamMemberService.remove', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    teamMemberService.remove.mockResolvedValue(undefined);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    await controller.remove(id, {}, tenantId);

    expect(teamMemberService.remove).toHaveBeenCalledWith(id, tenantId);
  });
});
