import { Controller, Get, Post, Body } from '@nestjs/common';
import { TraceAPM, APMUtils } from './utils/apm.utils';

@Controller('products')
export class ProductController {
  @Get()
  @TraceAPM({
    spanName: 'ProductController.findAll',
    labels: { operation: 'read', entity: 'product' },
  })
  async findAll() {
    return APMUtils.withSpan(
      'products.findAll',
      () => {
        APMUtils.addLabels({
          operation_type: 'database.query',
          entity_name: 'product',
          controller: 'products',
        });

        // Your business logic here
        return Promise.resolve([]); // Replace with actual service call
      },
      'db.query',
    );
  }

  @Post()
  @TraceAPM({
    spanName: 'ProductController.create',
    labels: { operation: 'create', entity: 'product' },
  })
  async create(@Body() data: unknown) {
    return APMUtils.withSpan(
      'products.create',
      () => {
        APMUtils.addLabels({
          operation_type: 'database.insert',
          entity_name: 'product',
          controller: 'products',
        });

        // Your business logic here
        return Promise.resolve(data); // Replace with actual service call
      },
      'db.insert',
    );
  }
}
