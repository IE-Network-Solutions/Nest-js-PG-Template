import { Global, Module } from '@nestjs/common';
import { PermissionModule } from './modules/permission/permission.module';
import { ClientsModule } from './modules/clients/clients.module';
@Global()
@Module({
  imports: [
    PermissionModule,
    ClientsModule,
  ],
})
export class CoreModule { }
