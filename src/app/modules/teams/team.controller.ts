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
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { TeamService } from './team.service';
import { Team } from './team.entity';

@ApiTags('teams')
@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @ApiOperation({ summary: 'Create a team' })
  create(
    @Body() dto: CreateTeamDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Team> {
    if (!tenantId) {
      throw new BadRequestException('tenantId header is required');
    }
    return this.teamService.create(dto, tenantId);
  }

  @Get()
  @ApiOperation({ summary: 'List teams for a tenant' })
  findAll(@Headers('tenantId') tenantId?: string): Promise<Team[]> {
    if (!tenantId) {
      throw new BadRequestException('tenantId header is required');
    }
    return this.teamService.findAllByTenant(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a team by id' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Team> {
    return this.teamService.findOne(id, tenantId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a team' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTeamDto,
    @Headers('tenantId') tenantId?: string,
  ): Promise<Team> {
    return this.teamService.update(id, dto, tenantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a team' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('tenantId') tenantId?: string,
  ): Promise<void> {
    return this.teamService.remove(id, tenantId);
  }
}
