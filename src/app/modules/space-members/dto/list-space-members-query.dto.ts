import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class ListSpaceMembersQueryDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  spaceId: string;
}
