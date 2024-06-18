import { Global, Module } from '@nestjs/common';

import { PermissionModule } from './modules/permission/permission.module';
import { ProductsModule } from './modules/products/products.module';
import { UsersModule } from './modules/users/users.module';

@Global()
@Module({
  imports: [PermissionModule, ProductsModule, UsersModule],
})
export class CoreModule { }
