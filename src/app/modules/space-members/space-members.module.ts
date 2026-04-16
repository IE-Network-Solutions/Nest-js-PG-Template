import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SpacesModule } from '../spaces/spaces.module';
import { SpaceMember } from './space-member.entity';
import { SpaceMemberController } from './space-member.controller';
import { SpaceMemberService } from './space-member.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SpaceMember]),
    forwardRef(() => SpacesModule),
  ],
  controllers: [SpaceMemberController],
  providers: [SpaceMemberService],
  exports: [SpaceMemberService],
})
export class SpaceMembersModule {}
