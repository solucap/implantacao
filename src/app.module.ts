import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from './infra/database/supabase.module';
import { ImplantationModule } from './modules/implantation/implantation.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SupabaseModule,
    ImplantationModule,
    AdminModule,
  ],
})
export class AppModule {}
