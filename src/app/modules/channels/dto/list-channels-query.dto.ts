import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class ListChannelsQueryDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  spaceId: string;
}
