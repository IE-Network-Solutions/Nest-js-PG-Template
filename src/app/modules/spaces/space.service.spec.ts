import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { SpaceMemberService } from '../space-members/space-member.service';
import { SpaceService } from './space.service';
import { Space } from './space.entity';

describe('SpaceService', () => {
  let service: SpaceService;
  let repository: jest.Mocked<
    Pick<
      Repository<Space>,
      'create' | 'save' | 'find' | 'findOne' | 'softRemove'
    >
  >;
  let spaceMemberService: { create: jest.Mock };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      softRemove: jest.fn(),
    };
    spaceMemberService = { create: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpaceService,
        { provide: getRepositoryToken(Space), useValue: mockRepository },
        { provide: SpaceMemberService, useValue: spaceMemberService },
      ],
    }).compile();

    service = module.get(SpaceService);
    repository = module.get(getRepositoryToken(Space));
  });

  it('create should persist a space', async () => {
    const dto = {
      name: 'General',
      type: 'public',
      color: '#3B82F6',
      createdBy: '22222222-2222-2222-2222-222222222222',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const entity = { tenantId, ...dto } as Space;
    const saved = {
      id: '33333333-3333-3333-3333-333333333333',
      tenantId,
      ...dto,
    } as Space;
    repository.create.mockReturnValue(entity);
    repository.save.mockResolvedValue(saved);

    const result = await service.create(dto, tenantId);

    expect(repository.create).toHaveBeenCalledWith({
      tenantId,
      name: dto.name,
      type: dto.type,
      color: dto.color,
      createdBy: dto.createdBy,
    });
    expect(repository.save).toHaveBeenCalledWith(entity);
    expect(result).toBe(saved);
    expect(spaceMemberService.create).not.toHaveBeenCalled();
  });

  it('create should add creator as space member when type is private', async () => {
    const dto = {
      name: 'Secret',
      type: 'private' as const,
      color: '#3B82F6',
      createdBy: '22222222-2222-2222-2222-222222222222',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const entity = { tenantId, ...dto } as Space;
    const saved = {
      id: '33333333-3333-3333-3333-333333333333',
      tenantId,
      ...dto,
    } as Space;
    repository.create.mockReturnValue(entity);
    repository.save.mockResolvedValue(saved);
    spaceMemberService.create.mockResolvedValue({} as never);

    const result = await service.create(dto, tenantId);

    expect(result).toBe(saved);
    expect(spaceMemberService.create).toHaveBeenCalledTimes(1);
    expect(spaceMemberService.create).toHaveBeenCalledWith(
      {
        spaceId: saved.id,
        userId: dto.createdBy,
        role: 'owner',
      },
      tenantId,
    );
  });

  it('create should add invited memberIds for private spaces', async () => {
    const extraId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const dto = {
      name: 'Secret',
      type: 'private' as const,
      color: '#3B82F6',
      createdBy: '22222222-2222-4222-8222-222222222222',
      memberIds: [extraId, extraId],
    };
    const tenantId = '11111111-1111-4111-8111-111111111111';
    const entity = {
      tenantId,
      name: dto.name,
      type: dto.type,
      color: dto.color,
      createdBy: dto.createdBy,
    } as Space;
    const saved = {
      id: '33333333-3333-4333-8333-333333333333',
      tenantId,
      ...entity,
    } as Space;
    repository.create.mockReturnValue(entity);
    repository.save.mockResolvedValue(saved);
    spaceMemberService.create.mockResolvedValue({} as never);

    await service.create(dto, tenantId);

    expect(spaceMemberService.create).toHaveBeenCalledTimes(2);
    expect(spaceMemberService.create).toHaveBeenNthCalledWith(
      1,
      { spaceId: saved.id, userId: dto.createdBy, role: 'owner' },
      tenantId,
    );
    expect(spaceMemberService.create).toHaveBeenNthCalledWith(
      2,
      { spaceId: saved.id, userId: extraId, role: 'member' },
      tenantId,
    );
  });

  it('findAllByTenant should return spaces for tenant', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const spaces = [{ id: '33333333-3333-3333-3333-333333333333' } as Space];
    repository.find.mockResolvedValue(spaces);

    const result = await service.findAllByTenant(tenantId);

    expect(repository.find).toHaveBeenCalledWith({
      where: { tenantId },
      order: { createdAt: 'DESC' },
      relations: ['channels', 'members'],
    });
    expect(result).toBe(spaces);
  });

  it('findOne should throw when missing', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.findOne('33333333-3333-3333-3333-333333333333'),
    ).rejects.toThrow(NotFoundException);

    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id: '33333333-3333-3333-3333-333333333333' },
      relations: ['channels', 'members'],
    });
  });

  it('update should apply name, type, and color changes', async () => {
    const id = '33333333-3333-3333-3333-333333333333';
    const existing = {
      id,
      tenantId: '11111111-1111-1111-1111-111111111111',
      name: 'General',
      type: 'public',
      color: '#10B981',
      createdBy: '22222222-2222-2222-2222-222222222222',
    } as Space;
    repository.findOne.mockResolvedValue(existing);
    repository.save.mockImplementation(async (s: Space) => s);

    const result = await service.update(id, {
      name: 'Private lounge',
      type: 'private',
      color: '#3B82F6',
    });

    expect(result.name).toEqual('Private lounge');
    expect(result.type).toEqual('private');
    expect(result.color).toEqual('#3B82F6');
    expect(repository.save).toHaveBeenCalledWith(existing);
  });

  it('remove should soft-remove', async () => {
    const space = { id: '33333333-3333-3333-3333-333333333333' } as Space;
    repository.findOne.mockResolvedValue(space);
    repository.softRemove.mockResolvedValue(space);

    await service.remove(space.id);

    expect(repository.softRemove).toHaveBeenCalledWith(space);
  });
});
