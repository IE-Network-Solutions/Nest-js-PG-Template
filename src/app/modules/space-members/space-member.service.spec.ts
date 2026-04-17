import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Space } from '../spaces/space.entity';
import { SpaceService } from '../spaces/space.service';
import { SpaceMemberService } from './space-member.service';
import { SpaceMember } from './space-member.entity';

describe('SpaceMemberService', () => {
  let service: SpaceMemberService;
  let repository: jest.Mocked<
    Pick<
      Repository<SpaceMember>,
      'create' | 'save' | 'find' | 'findOne' | 'softRemove'
    >
  >;
  let spaceService: jest.Mocked<Pick<SpaceService, 'findOne'>>;

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      softRemove: jest.fn(),
    };
    const mockSpaceService = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpaceMemberService,
        { provide: getRepositoryToken(SpaceMember), useValue: mockRepository },
        { provide: SpaceService, useValue: mockSpaceService },
      ],
    }).compile();

    service = module.get(SpaceMemberService);
    repository = module.get(getRepositoryToken(SpaceMember));
    spaceService = module.get(SpaceService);
  });

  it('create should verify space then persist member', async () => {
    const dto = {
      spaceId: '22222222-2222-2222-2222-222222222222',
      userId: '33333333-3333-3333-3333-333333333333',
      role: 'member',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const entity = {
      tenantId,
      spaceId: dto.spaceId,
      userId: dto.userId,
      role: dto.role,
      joinedAt: new Date('2020-01-01'),
    } as SpaceMember;
    const saved = {
      id: '44444444-4444-4444-4444-444444444444',
      ...entity,
    } as SpaceMember;
    spaceService.findOne.mockResolvedValue({ id: dto.spaceId } as Space);
    repository.create.mockReturnValue(entity);
    repository.save.mockResolvedValue(saved);

    const result = await service.create(
      { ...dto, joinedAt: '2020-01-01T00:00:00.000Z' },
      tenantId,
    );

    expect(spaceService.findOne).toHaveBeenCalledWith(dto.spaceId, tenantId);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        tenantId,
        spaceId: dto.spaceId,
        userId: dto.userId,
        role: dto.role,
        joinedAt: new Date('2020-01-01T00:00:00.000Z'),
      }),
    );
    expect(repository.save).toHaveBeenCalledWith(entity);
    expect(result).toBe(saved);
  });

  it('findAllBySpace should load members after space check', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const spaceId = '22222222-2222-2222-2222-222222222222';
    const members = [
      { id: '44444444-4444-4444-4444-444444444444' } as SpaceMember,
    ];
    spaceService.findOne.mockResolvedValue({ id: spaceId } as Space);
    repository.find.mockResolvedValue(members);

    const result = await service.findAllBySpace(tenantId, spaceId);

    expect(spaceService.findOne).toHaveBeenCalledWith(spaceId, tenantId);
    expect(repository.find).toHaveBeenCalledWith({
      where: { tenantId, spaceId },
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
      spaceId: '22222222-2222-2222-2222-222222222222',
      userId: '33333333-3333-3333-3333-333333333333',
      role: 'member',
      joinedAt: new Date('2020-01-01'),
    } as SpaceMember;
    repository.findOne.mockResolvedValue(existing);
    repository.save.mockImplementation(async (m: SpaceMember) => m);

    const result = await service.update(id, {
      role: 'admin',
      joinedAt: '2021-06-15T00:00:00.000Z',
    });

    expect(result.role).toEqual('admin');
    expect(result.joinedAt).toEqual(new Date('2021-06-15T00:00:00.000Z'));
    expect(repository.save).toHaveBeenCalledWith(existing);
  });

  it('remove should soft-remove', async () => {
    const member = {
      id: '44444444-4444-4444-4444-444444444444',
    } as SpaceMember;
    repository.findOne.mockResolvedValue(member);
    repository.softRemove.mockResolvedValue(member);

    await service.remove(member.id);

    expect(repository.softRemove).toHaveBeenCalledWith(member);
  });
});
