import { Controller, Get } from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('squads')
  async getSquads(): Promise<any> {
    return this.adminService.getSquads();
  }

  @Get('rules')
  async getRules(): Promise<any> {
    return this.adminService.getRules();
  }

  @Get('executions')
  async getExecutions(): Promise<any> {
    return this.adminService.getExecutions();
  }

  @Get('config')
  async getConfig(): Promise<any> {
    return this.adminService.getConfig();
  }
}
