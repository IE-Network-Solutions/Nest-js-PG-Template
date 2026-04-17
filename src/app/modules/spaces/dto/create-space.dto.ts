import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateSpaceDto {
  @ApiProperty({ example: 'Engineering' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(255)
  name: string;

  @ApiProperty({ enum: ['public', 'private'] })
  @IsString()
  @IsIn(['public', 'private'])
  type: string;

  @ApiProperty({ example: '#3B82F6' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(50)
  color: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  createdBy: string;

  @ApiPropertyOptional({
    type: [String],
    format: 'uuid',
    description:
      'User ids to add as members. For private spaces, applied after the creator is added as owner.',
  })
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  memberIds?: string[];
}
