import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { TraceAPM, APMUtils } from './utils/apm.utils';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @TraceAPM({
    spanName: 'AppController.getHello',
    labels: { operation: 'health-check', endpoint: '/' },
  })
  async getHello(): Promise<string> {
    return APMUtils.withSpan(
      'app.getHello',
      () => {
        APMUtils.addLabels({
          operation_type: 'health-check',
          controller: 'app',
        });

        return Promise.resolve(this.appService.getHello());
      },
      'app.controller',
    );
  }
}
