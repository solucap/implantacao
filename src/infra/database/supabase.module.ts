import { Module, Global } from '@nestjs/common';
import { SupabaseClientService } from './supabase.client';

@Global()
@Module({
  providers: [SupabaseClientService],
  exports: [SupabaseClientService],
})
export class SupabaseModule {}
