import { Global, Module } from '@nestjs/common';

import { PermissionModule } from './modules/permission/permission.module';
import { ProductsModule } from './modules/products/products.module';

@Global()
@Module({
  imports: [PermissionModule, ProductsModule],
})
export class CoreModule { }

