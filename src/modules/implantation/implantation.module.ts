import { Module } from '@nestjs/common';
import { ImplantationController } from './implantation.controller';
import { ImplantationService } from './implantation.service';
import { RunnerModule } from '../../core/runner/runner.module';

@Module({
  imports: [RunnerModule],
  controllers: [ImplantationController],
  providers: [ImplantationService],
})
export class ImplantationModule {}
