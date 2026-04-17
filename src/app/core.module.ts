import { Global, Module } from '@nestjs/common';
import { ProductsModule } from './modules/products/products.module';
import { ClientsModule } from './modules/clients/clients.module';
@Global()
@Module({
  imports: [
    ProductsModule,
    ClientsModule,
  ],
})
export class CoreModule { }
