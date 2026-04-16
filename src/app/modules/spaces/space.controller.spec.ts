import { Test, TestingModule } from '@nestjs/testing';
import { SpaceController } from './space.controller';
import { SpaceService } from './space.service';
import { Space } from './space.entity';

describe('SpaceController', () => {
  let controller: SpaceController;
  let spaceService: jest.Mocked<
    Pick<
      SpaceService,
      'create' | 'findAllByTenant' | 'findOne' | 'update' | 'remove'
    >
  >;

  beforeEach(async () => {
    const mockSpaceService = {
      create: jest.fn(),
      findAllByTenant: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SpaceController],
      providers: [{ provide: SpaceService, useValue: mockSpaceService }],
    }).compile();

    controller = module.get(SpaceController);
    spaceService = module.get(SpaceService);
  });

  it('create should delegate to SpaceService.create', async () => {
    const dto = {
      name: 'General',
      type: 'public' as const,
      color: '#3B82F6',
      createdBy: '22222222-2222-2222-2222-222222222222',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const space = {
      id: '33333333-3333-3333-3333-333333333333',
      tenantId,
      ...dto,
    } as Space;
    spaceService.create.mockResolvedValue(space);

    const result = await controller.create(dto, tenantId);

    expect(spaceService.create).toHaveBeenCalledWith(dto, tenantId);
    expect(result).toBe(space);
  });

  it('findAll should delegate to SpaceService.findAllByTenant', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const spaces = [{ id: '33333333-3333-3333-3333-333333333333' } as Space];
    spaceService.findAllByTenant.mockResolvedValue(spaces);

    const result = await controller.findAll({}, tenantId);

    expect(spaceService.findAllByTenant).toHaveBeenCalledWith(tenantId);
    expect(result).toBe(spaces);
  });

  it('findOne should delegate to SpaceService.findOne', async () => {
    const id = '33333333-3333-3333-3333-333333333333';
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const space = { id } as Space;
    spaceService.findOne.mockResolvedValue(space);

    const result = await controller.findOne(id, {}, tenantId);

    expect(spaceService.findOne).toHaveBeenCalledWith(id, tenantId);
    expect(result).toBe(space);
  });

  it('update should delegate to SpaceService.update', async () => {
    const id = '33333333-3333-3333-3333-333333333333';
    const dto = { type: 'private' as const, color: '#3B82F6' };
    const space = { id, type: 'private', color: '#3B82F6' } as Space;
    spaceService.update.mockResolvedValue(space);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    const result = await controller.update(id, dto, {}, tenantId);

    expect(spaceService.update).toHaveBeenCalledWith(id, dto, tenantId);
    expect(result).toBe(space);
  });

  it('remove should delegate to SpaceService.remove', async () => {
    const id = '33333333-3333-3333-3333-333333333333';
    spaceService.remove.mockResolvedValue(undefined);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    await controller.remove(id, {}, tenantId);

    expect(spaceService.remove).toHaveBeenCalledWith(id, tenantId);
  });
});
