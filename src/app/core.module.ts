import { Global, Module } from '@nestjs/common';
import { ProductsModule } from './modules/products/products.module';
import { PermissionModule } from './modules/permission/permission.module';

@Global()
@Module({
  imports: [ProductsModule, PermissionModule],
})
export class CoreModule {}
