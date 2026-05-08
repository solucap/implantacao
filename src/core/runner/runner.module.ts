import { Module } from '@nestjs/common';
import { RunnerService } from './runner.service';
import { RulesEngineModule } from '../rules-engine/rules-engine.module';
import { NextStepsModule } from '../next-steps/next-steps.module';

@Module({
  imports: [RulesEngineModule, NextStepsModule],
  providers: [RunnerService],
  exports: [RunnerService],
})
export class RunnerModule {}
