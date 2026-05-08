import { Module } from '@nestjs/common';
import { NextStepsService } from './next-steps.service';

@Module({
  providers: [NextStepsService],
  exports: [NextStepsService],
})
export class NextStepsModule {}
