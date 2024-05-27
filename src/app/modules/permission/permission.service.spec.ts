import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { mockDeep, MockProxy } from 'jest-mock-extended';
import { Repository } from 'typeorm';
import { PermissionService } from './permission.service';
import { Permission } from './entities/permission.entity';

describe('PermissionService', () => {
  let permissionService: PermissionService;
  let permissionRepository: MockProxy<Repository<Permission>>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        PermissionService,
        {
          provide: getRepositoryToken(Permission),
          useValue: mockDeep<Repository<Permission>>(),
        },
      ],
    }).compile();

    permissionService = moduleRef.get<PermissionService>(PermissionService);
    permissionRepository = moduleRef.get(getRepositoryToken(Permission));
  });

  // describe('createPermission', () => {
  //   it('should create a permission', async () => {
  //     const permission = new Permission();
  //     permission.name = 'permission1';
  //     permission.slug = 'permission1';

  //     permissionRepository.create.mockReturnValue(permission);
  //     permissionRepository.save.mockResolvedValue(permission);

  //     const result = await permissionService.create(permission);

  //     expect(result).toBe(permission);
  //     expect(permissionRepository.create).toHaveBeenCalledWith(permission);
  //   });
  // });

  // describe('updatePermission', () => {
    
  //   it('should update a permission', async () => {
  //     const permission = new Permission();
  //     permission.id = '0be46f14-46f5-44c6-805f-f6ab515ee61c';
  //     permission.name = 'permission1';
  //     permission.slug = 'permission1';

  //     const updatedPermission = { ...permission, name: 'updatedPermission' };
  //     permissionRepository.findOne.mockResolvedValue(permission);
  //     permissionRepository.save.mockResolvedValue(updatedPermission);

  //     const result = await permissionService.update(
  //       permission.id,
  //       updatedPermission,
  //     );

  //     expect(result).toBe(updatedPermission);
  //     expect(permissionRepository.findOne).toHaveBeenCalledWith({
  //       where: { id: permission.id },
  //     });
  //     expect(permissionRepository.save).toHaveBeenCalledWith(permission);
  //   });
  // });

  // describe('deletePermissionById', () => {
  //   it('should delete a permission on remove', async () => {
  //     const id = '1';
  //     const permission = new Permission();
  //     permission.id = id;
  //     permissionRepository.findOne.mockResolvedValue(permission);
  //     permissionRepository.delete.mockResolvedValue({ affected: 1, raw: {} });

  //     const result = await permissionService.remove(id);

  //     expect(result).toEqual({ affected: 1, raw: {} });
  //     expect(permissionRepository.findOne).toHaveBeenCalledWith({
  //       where: { id: permission.id },
  //     });
  //     expect(permissionRepository.delete).toHaveBeenCalledWith(id);
  //   });
  // });

  // describe('getPermissionById', () => {
  //   it('should return a permission by id', async () => {
  //     const id = '1';
  //     const expectedPermission = new Permission();
  //     expectedPermission.id = id;
  //     expectedPermission.name = 'permission1';

  //     permissionRepository.findOneBy.mockResolvedValue(expectedPermission);

  //     const result = await permissionService.findOne(id);

  //     expect(result).toEqual(expectedPermission);
  //     expect(permissionRepository.findOneBy).toHaveBeenCalledWith({ id });
  //   });

  //   it('should return undefined if no permission is found with the given id', async () => {
  //     const id = '1';

  //     permissionRepository.findOneBy.mockResolvedValue(undefined);

  //     const result = await permissionService.findOne(id);

  //     expect(result).toBeUndefined();
  //     expect(permissionRepository.findOneBy).toHaveBeenCalledWith({ id });
  //   });
  // });
});
