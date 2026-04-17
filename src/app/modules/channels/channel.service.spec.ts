import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Space } from '../spaces/space.entity';
import { SpaceService } from '../spaces/space.service';
import { ChannelService } from './channel.service';
import { Channel } from './channel.entity';

describe('ChannelService', () => {
  let service: ChannelService;
  let repository: jest.Mocked<
    Pick<
      Repository<Channel>,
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
        ChannelService,
        { provide: getRepositoryToken(Channel), useValue: mockRepository },
        { provide: SpaceService, useValue: mockSpaceService },
      ],
    }).compile();

    service = module.get(ChannelService);
    repository = module.get(getRepositoryToken(Channel));
    spaceService = module.get(SpaceService);
  });

  it('create should verify space then persist channel', async () => {
    const dto = {
      name: 'General',
      description: 'Main discussions',
      type: 'public',
      layout: 'threads',
      spaceId: '22222222-2222-2222-2222-222222222222',
      createdBy: '33333333-3333-3333-3333-333333333333',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const entity = { tenantId, ...dto } as Channel;
    const saved = {
      id: '44444444-4444-4444-4444-444444444444',
      tenantId,
      ...dto,
    } as Channel;
    spaceService.findOne.mockResolvedValue({ id: dto.spaceId } as Space);
    repository.create.mockReturnValue(entity);
    repository.save.mockResolvedValue(saved);

    const result = await service.create(dto, tenantId);

    expect(spaceService.findOne).toHaveBeenCalledWith(dto.spaceId, tenantId);
    expect(repository.create).toHaveBeenCalledWith({
      tenantId,
      name: dto.name,
      description: dto.description,
      type: dto.type,
      layout: dto.layout,
      spaceId: dto.spaceId,
      createdBy: dto.createdBy,
    });
    expect(repository.save).toHaveBeenCalledWith(entity);
    expect(result).toBe(saved);
  });

  it('findAllBySpace should load channels after space check', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const spaceId = '22222222-2222-2222-2222-222222222222';
    const channels = [
      { id: '44444444-4444-4444-4444-444444444444' } as Channel,
    ];
    spaceService.findOne.mockResolvedValue({ id: spaceId } as Space);
    repository.find.mockResolvedValue(channels);

    const result = await service.findAllBySpace(tenantId, spaceId);

    expect(spaceService.findOne).toHaveBeenCalledWith(spaceId, tenantId);
    expect(repository.find).toHaveBeenCalledWith({
      where: { tenantId, spaceId },
      order: { createdAt: 'DESC' },
    });
    expect(result).toBe(channels);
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
      name: 'General',
      description: 'Main discussions',
      type: 'public',
      layout: 'threads',
      spaceId: '22222222-2222-2222-2222-222222222222',
      createdBy: '33333333-3333-3333-3333-333333333333',
    } as Channel;
    repository.findOne.mockResolvedValue(existing);
    repository.save.mockImplementation(async (channel: Channel) => channel);

    const result = await service.update(id, {
      name: 'Announcements',
      description: 'Updates only',
      type: 'private',
      layout: 'posts',
      updatedBy: '55555555-5555-5555-5555-555555555555',
    });

    expect(result.name).toEqual('Announcements');
    expect(result.description).toEqual('Updates only');
    expect(result.type).toEqual('private');
    expect(result.layout).toEqual('posts');
    expect(result.updatedBy).toEqual('55555555-5555-5555-5555-555555555555');
    expect(repository.save).toHaveBeenCalledWith(existing);
  });

  it('remove should save deletedBy then soft-remove', async () => {
    const channel = { id: '44444444-4444-4444-4444-444444444444' } as Channel;
    repository.findOne.mockResolvedValue(channel);
    repository.save.mockResolvedValue(channel);
    repository.softRemove.mockResolvedValue(channel);

    await service.remove(
      channel.id,
      '11111111-1111-1111-1111-111111111111',
      '55555555-5555-5555-5555-555555555555',
    );

    expect(repository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        deletedBy: '55555555-5555-5555-5555-555555555555',
      }),
    );
    expect(repository.softRemove).toHaveBeenCalledWith(channel);
  });
});
