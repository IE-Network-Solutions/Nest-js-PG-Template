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
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { ListTeamMembersQueryDto } from './dto/list-team-members-query.dto';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto';
import { TeamMember } from './team-member.entity';
import { TeamMemberService } from './team-member.service';

@ApiTags('team-members')
@Controller('team-members')
export class TeamMemberController {
  constructor(private readonly teamMemberService: TeamMemberService) {}

  @Post()
  @ApiOperation({ summary: 'Add a member to a team' })
  create(
    @Body() dto: CreateTeamMemberDto,
    @Headers('tenanntId') tenanntId?: string,
  ): Promise<TeamMember> {
    if (!tenanntId) {
      throw new BadRequestException('tenanntId header is required');
    }
    return this.teamMemberService.create(dto, tenanntId);
  }

  @Get()
  @ApiOperation({ summary: 'List members of a team within a tenant' })
  findAll(
    @Query() query: ListTeamMembersQueryDto,
    @Headers('tenanntId') tenanntId?: string,
  ): Promise<TeamMember[]> {
    if (!tenanntId) {
      throw new BadRequestException('tenanntId header is required');
    }
    return this.teamMemberService.findAllByTeam(tenanntId, query.teamId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a team member by id' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('tenanntId') tenanntId?: string,
  ): Promise<TeamMember> {
    return this.teamMemberService.findOne(id, tenanntId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a team member' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTeamMemberDto,
    @Headers('tenanntId') tenanntId?: string,
  ): Promise<TeamMember> {
    return this.teamMemberService.update(id, dto, tenanntId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete a team member' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('tenanntId') tenanntId?: string,
  ): Promise<void> {
    return this.teamMemberService.remove(id, tenanntId);
  }
}
