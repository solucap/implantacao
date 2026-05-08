import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { SupabaseClientService } from '../../infra/database/supabase.client';
import { ImplantationService } from './implantation.service';
import { RunImplantationDto } from './dto/run-implantation.dto';

@Controller('implantation')
export class ImplantationController {
  constructor(
    private readonly implantationService: ImplantationService,
    private readonly supabase: SupabaseClientService,
  ) {}

  @Post('run')
  async run(@Body() dto: RunImplantationDto) {
    return this.implantationService.run(dto);
  }

  @Post('mock')
  async mock() {
    return {
      status: 'blocked',
      executionId: 'mock-123',
      actions: ['BLOCK'],
      nextSteps: [
        'Realizar treinamento financeiro',
        'Organizar plano de contas',
        'Implantar rotina de fechamento mensal',
      ],
    };
  }

  @Get('projects')
  async projects() {
    const { data, error } = await this.supabase.db
      .from('pipeline_executions')
      .select('project_id, client_name, status, started_at, finished_at, next_steps')
      .order('started_at', { ascending: false });

    if (error) return [];

    const projectMap = new Map<string, any>();
    for (const row of data as any[]) {
      if (!row.project_id) continue;
      if (!projectMap.has(row.project_id)) {
        projectMap.set(row.project_id, {
          projectId: row.project_id,
          clientName: row.client_name ?? 'Desconhecido',
          status: row.status,
          lastRunAt: row.started_at,
          nextSteps: row.next_steps ?? [],
        });
      }
    }

    return Array.from(projectMap.values());
  }

  @Get('history/:projectId')
  async history(@Param('projectId') projectId: string) {
    const { data, error } = await this.supabase.db
      .from('pipeline_executions')
      .select('id, status, started_at, next_steps')
      .eq('project_id', projectId)
      .order('started_at', { ascending: false });

    if (error) throw new Error(error.message);

    return data.map((row: any) => ({
      executionId: row.id,
      status: row.status,
      started_at: row.started_at,
      nextSteps: row.next_steps ?? [],
    }));
  }
}
