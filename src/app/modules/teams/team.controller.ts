import {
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
import { CreateTeamDto } from './dto/create-team.dto';
import { ListTeamsQueryDto } from './dto/list-teams-query.dto';
import { TenantScopedQueryDto } from './dto/tenant-scoped-query.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { TeamService } from './team.service';
import { Team } from './team.entity';

@ApiTags('teams')
@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @ApiOperation({ summary: 'Create a team' })
  create(@Body() dto: CreateTeamDto, @Headers('tenantId') tenantId?: string): Promise<Team> {
    return this.teamService.create(dto, tenantId!);
  }

  @Get()
  @ApiOperation({ summary: 'List teams for a tenant' })
  findAll(@Query() _query: ListTeamsQueryDto, @Headers('tenantId') tenantId?: string): Promise<Team[]> {
    return this.teamService.findAllByTenant(tenantId!);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a team by id' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() _query: TenantScopedQueryDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Team> {
    return this.teamService.findOne(id, tenantId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a team' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTeamDto,
    @Query() _query: TenantScopedQueryDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Team> {
    return this.teamService.update(id, dto, tenantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a team' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() _query: TenantScopedQueryDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<void> {
    return this.teamService.remove(id, tenantId);
  }
}
