import { Test, TestingModule } from '@nestjs/testing';
import { ChannelController } from './channel.controller';
import { ChannelService } from './channel.service';
import { Channel } from './channel.entity';

describe('ChannelController', () => {
  let controller: ChannelController;
  let channelService: jest.Mocked<
    Pick<
      ChannelService,
      'create' | 'findAllBySpace' | 'findOne' | 'update' | 'remove'
    >
  >;

  beforeEach(async () => {
    const mockChannelService = {
      create: jest.fn(),
      findAllBySpace: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChannelController],
      providers: [{ provide: ChannelService, useValue: mockChannelService }],
    }).compile();

    controller = module.get(ChannelController);
    channelService = module.get(ChannelService);
  });

  it('create should delegate to ChannelService.create', async () => {
    const dto = {
      name: 'General',
      description: 'Main discussions',
      type: 'public' as const,
      layout: 'threads' as const,
      spaceId: '22222222-2222-2222-2222-222222222222',
      createdBy: '33333333-3333-3333-3333-333333333333',
    };
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const channel = {
      id: '44444444-4444-4444-4444-444444444444',
      tenantId,
      ...dto,
    } as Channel;
    channelService.create.mockResolvedValue(channel);

    const result = await controller.create(dto, tenantId);

    expect(channelService.create).toHaveBeenCalledWith(dto, tenantId);
    expect(result).toBe(channel);
  });

  it('findAll should delegate to ChannelService.findAllBySpace', async () => {
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const spaceId = '22222222-2222-2222-2222-222222222222';
    const channels = [
      { id: '44444444-4444-4444-4444-444444444444' } as Channel,
    ];
    channelService.findAllBySpace.mockResolvedValue(channels);

    const result = await controller.findAll({ spaceId }, tenantId);

    expect(channelService.findAllBySpace).toHaveBeenCalledWith(
      tenantId,
      spaceId,
    );
    expect(result).toBe(channels);
  });

  it('findOne should delegate to ChannelService.findOne', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    const tenantId = '11111111-1111-1111-1111-111111111111';
    const channel = { id } as Channel;
    channelService.findOne.mockResolvedValue(channel);

    const result = await controller.findOne(id, {}, tenantId);

    expect(channelService.findOne).toHaveBeenCalledWith(id, tenantId);
    expect(result).toBe(channel);
  });

  it('update should delegate to ChannelService.update', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    const dto = {
      layout: 'posts' as const,
      updatedBy: '55555555-5555-5555-5555-555555555555',
    };
    const channel = { id, layout: 'posts' } as Channel;
    channelService.update.mockResolvedValue(channel);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    const result = await controller.update(id, dto, {}, tenantId);

    expect(channelService.update).toHaveBeenCalledWith(id, dto, tenantId);
    expect(result).toBe(channel);
  });

  it('remove should delegate to ChannelService.remove', async () => {
    const id = '44444444-4444-4444-4444-444444444444';
    const query = { deletedBy: '55555555-5555-5555-5555-555555555555' };
    channelService.remove.mockResolvedValue(undefined);

    const tenantId = '11111111-1111-1111-1111-111111111111';
    await controller.remove(id, query, tenantId);

    expect(channelService.remove).toHaveBeenCalledWith(
      id,
      tenantId,
      query.deletedBy,
    );
  });
});
