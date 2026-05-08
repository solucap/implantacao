import { Injectable } from '@nestjs/common';
import { RunnerService, PipelineResult } from '../../core/runner/runner.service';
import { RunImplantationDto } from './dto/run-implantation.dto';

@Injectable()
export class ImplantationService {
  constructor(private readonly runner: RunnerService) {}

  run(dto: RunImplantationDto): Promise<PipelineResult> {
    return this.runner.run(dto.clientName, dto.steps, dto.projectId);
  }
}
