import { Test, TestingModule } from '@nestjs/testing';
import { SpaceMemberController } from './space-member.controller';
import { SpaceMemberService } from './space-member.service';
import { SpaceMember } from './space-member.entity';

describe('SpaceMemberController', () => {
  let controller: SpaceMemberController;
  let spaceMemberService: jest.Mocked<
    Pick<
      SpaceMemberService,
      'create' | 'findAllBySpace' | 'findOne' | 'update' | 'remove'
    >
  >;

  beforeEach(async () => {
    const mockService = {
      create: jest.fn(),
      findAllBySpace: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SpaceMemberController],
      providers: [{ provide: SpaceMemberService, useValue: mockService }],
    }).compile();

    controller = module.get(SpaceMemberController);
    spaceMemberService = module.get(SpaceMemberService);
  });

  it('create should delegate to SpaceMemberService.create', async () => {
    const dto = {
      spaceId: '22222222-2222-2222-2222-222222222222',
      userId: '33333333-3333-3333-3333-333333333333',
      role: 'member',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const member = {
      id: '44444444-4444-4444-4444-444444444444',
      tenantId,
      ...dto,
    } as SpaceMember;
    spaceMemberService.create.mockResolvedValue(member);

    const result = await controller.create(dto, tenantId);

    expect(spaceMemberService.create).toHaveBeenCalledWith(dto, tenantId);
    expect(result).toBe(member);
  });

  it('findAll should delegate to SpaceMemberService.findAllBySpace', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const spaceId = '22222222-2222-2222-2222-222222222222';
    const members = [
      { id: '44444444-4444-4444-4444-444444444444' } as SpaceMember,
    ];
    spaceMemberService.findAllBySpace.mockResolvedValue(members);

    const result = await controller.findAll({ spaceId }, tenantId);

    expect(spaceMemberService.findAllBySpace).toHaveBeenCalledWith(
      tenantId,
      spaceId,
    );
    expect(result).toBe(members);
  });

  it('findOne should delegate to SpaceMemberService.findOne', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const member = { id } as SpaceMember;
    spaceMemberService.findOne.mockResolvedValue(member);

    const result = await controller.findOne(id, {}, tenantId);

    expect(spaceMemberService.findOne).toHaveBeenCalledWith(id, tenantId);
    expect(result).toBe(member);
  });

  it('update should delegate to SpaceMemberService.update', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    const dto = { role: 'admin' };
    const member = { id, role: 'admin' } as SpaceMember;
    spaceMemberService.update.mockResolvedValue(member);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    const result = await controller.update(id, dto, {}, tenantId);

    expect(spaceMemberService.update).toHaveBeenCalledWith(id, dto, tenantId);
    expect(result).toBe(member);
  });

  it('remove should delegate to SpaceMemberService.remove', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    spaceMemberService.remove.mockResolvedValue(undefined);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    await controller.remove(id, {}, tenantId);

    expect(spaceMemberService.remove).toHaveBeenCalledWith(id, tenantId);
  });
});
