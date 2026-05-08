import { Injectable } from '@nestjs/common';

export interface NextStepsContext {
  prioridade?: string;
}

@Injectable()
export class NextStepsService {
  getNextSteps(context: NextStepsContext): string[] {
    switch (context.prioridade) {
      case 'financeiro':
        return [
          'Realizar treinamento financeiro',
          'Organizar plano de contas',
          'Implantar rotina de fechamento mensal',
        ];
      case 'operacional':
        return [
          'Padronizar processos operacionais',
          'Definir responsáveis por atividade',
          'Criar checklist de execução',
        ];
      case 'comercial':
        return [
          'Estruturar funil de vendas',
          'Definir metas comerciais',
          'Implementar rotina de acompanhamento',
        ];
      default:
        return [
          'Realizar diagnóstico detalhado',
          'Definir plano de ação inicial',
        ];
    }
  }
}
