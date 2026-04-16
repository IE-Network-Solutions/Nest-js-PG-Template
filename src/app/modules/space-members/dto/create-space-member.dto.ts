import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateSpaceMemberDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  spaceId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  userId: string;

  @ApiProperty({ example: 'member' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  role: string;

  @ApiPropertyOptional({ description: 'Defaults to now when omitted' })
  @IsOptional()
  @IsDateString()
  joinedAt?: string;
}
