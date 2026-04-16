import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateChannelDto {
  @ApiProperty({ example: 'General' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 'Main discussions for the space' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiProperty({ enum: ['public', 'private'] })
  @IsString()
  @IsIn(['public', 'private'])
  type: string;

  @ApiProperty({ enum: ['threads', 'posts'] })
  @IsString()
  @IsIn(['threads', 'posts'])
  layout: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  spaceId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  createdBy: string;
}
