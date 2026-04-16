import { Global, Module } from '@nestjs/common';
import { ChannelsModule } from './modules/channels/channels.module';
import { SpaceMembersModule } from './modules/space-members/space-members.module';
import { SpacesModule } from './modules/spaces/spaces.module';
import { TeamMembersModule } from './modules/team-members/team-members.module';
import { TeamsModule } from './modules/teams/teams.module';
@Global()
@Module({
  imports: [
    TeamsModule,
    TeamMembersModule,
    SpacesModule,
    ChannelsModule,
    SpaceMembersModule,
  ],
})
export class CoreModule { }
