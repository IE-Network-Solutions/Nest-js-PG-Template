import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class ListTeamMembersQueryDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  teamId: string;
}
