import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateSpaceMemberDto } from './dto/create-space-member.dto';
import { ListSpaceMembersQueryDto } from './dto/list-space-members-query.dto';
import { UpdateSpaceMemberDto } from './dto/update-space-member.dto';
import { SpaceMember } from './space-member.entity';
import { SpaceMemberService } from './space-member.service';

@ApiTags('space-members')
@Controller('space-members')
export class SpaceMemberController {
  constructor(private readonly spaceMemberService: SpaceMemberService) {}

  @Post()
  @ApiOperation({ summary: 'Add a member to a space' })
  create(
    @Body() dto: CreateSpaceMemberDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<SpaceMember> {
    if (!tenantId) {
      throw new BadRequestException('tenantId header is required');
    }
    return this.spaceMemberService.create(dto, tenantId);
  }

  @Get()
  @ApiOperation({ summary: 'List members of a space within a tenant' })
  findAll(
    @Query() query: ListSpaceMembersQueryDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<SpaceMember[]> {
    if (!tenantId) {
      throw new BadRequestException('tenantId header is required');
    }
    return this.spaceMemberService.findAllBySpace(tenantId, query.spaceId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a space member by id' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('tenantId') tenantId?: string,
  ): Promise<SpaceMember> {
    return this.spaceMemberService.findOne(id, tenantId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a space member' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSpaceMemberDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<SpaceMember> {
    return this.spaceMemberService.update(id, dto, tenantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a space member' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('tenantId') tenantId?: string,
  ): Promise<void> {
    return this.spaceMemberService.remove(id, tenantId);
  }
}
