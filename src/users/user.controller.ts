import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { User } from '../entities/user.entity';
import { TraceAPM, APMUtils } from '../utils/apm.utils';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @TraceAPM({
    spanName: 'UserController.findAll',
    labels: { operation: 'read', entity: 'user' },
  })
  async findAll(): Promise<User[]> {
    return APMUtils.withSpan(
      'users.findAll',
      async () => {
        APMUtils.addLabels({
          operation_type: 'database.query',
          entity_name: 'user',
          controller: 'users',
        });

        return this.userService.findAll();
      },
      'db.query',
    );
  }

  @Get(':id')
  @TraceAPM({
    spanName: 'UserController.findOne',
    labels: { operation: 'read', entity: 'user' },
  })
  async findOne(@Param('id') id: string): Promise<User> {
    return APMUtils.withSpan(
      'users.findOne',
      async () => {
        APMUtils.addLabels({
          operation_type: 'database.query',
          entity_name: 'user',
          user_id: id,
        });

        const user = await this.userService.findOne(id);
        if (!user) {
          APMUtils.addLabels({ error_type: 'NotFound' });
          throw new NotFoundException('User not found');
        }

        APMUtils.addLabels({ user_email: user.email });
        return user;
      },
      'db.query',
    );
  }

  @Get('email/:email')
  @TraceAPM({
    spanName: 'UserController.findByEmail',
    labels: { operation: 'read', entity: 'user' },
  })
  async findByEmail(@Param('email') email: string): Promise<User> {
    return APMUtils.withSpan(
      'users.findByEmail',
      async () => {
        APMUtils.addLabels({
          operation_type: 'database.query',
          entity_name: 'user',
          user_email: email,
        });

        const user = await this.userService.findByEmail(email);
        if (!user) {
          APMUtils.addLabels({ error_type: 'NotFound' });
          throw new NotFoundException('User not found');
        }

        APMUtils.addLabels({ user_id: user.id });
        return user;
      },
      'db.query',
    );
  }

  @Post()
  @TraceAPM({
    spanName: 'UserController.create',
    labels: { operation: 'create', entity: 'user' },
  })
  async create(@Body() userData: Partial<User>): Promise<User> {
    return APMUtils.withSpan(
      'users.create',
      async () => {
        APMUtils.addLabels({
          operation_type: 'database.insert',
          entity_name: 'user',
          user_email: userData.email || 'unknown',
        });

        return this.userService.create(userData);
      },
      'db.insert',
    );
  }

  @Put(':id')
  @TraceAPM({
    spanName: 'UserController.update',
    labels: { operation: 'update', entity: 'user' },
  })
  async update(
    @Param('id') id: string,
    @Body() userData: Partial<User>,
  ): Promise<User> {
    return APMUtils.withSpan(
      'users.update',
      async () => {
        APMUtils.addLabels({
          operation_type: 'database.update',
          entity_name: 'user',
          user_id: id,
        });

        const user = await this.userService.update(id, userData);
        if (!user) {
          APMUtils.addLabels({ error_type: 'NotFound' });
          throw new NotFoundException('User not found');
        }

        APMUtils.addLabels({ user_email: user.email });
        return user;
      },
      'db.update',
    );
  }

  @Delete(':id')
  @TraceAPM({
    spanName: 'UserController.softDelete',
    labels: { operation: 'delete', entity: 'user' },
  })
  async softDelete(@Param('id') id: string): Promise<{ message: string }> {
    return APMUtils.withSpan(
      'users.softDelete',
      async () => {
        APMUtils.addLabels({
          operation_type: 'database.soft_delete',
          entity_name: 'user',
          user_id: id,
        });

        await this.userService.softDelete(id);
        return { message: 'User soft deleted successfully' };
      },
      'db.delete',
    );
  }

  @Delete(':id/hard')
  @TraceAPM({
    spanName: 'UserController.hardDelete',
    labels: { operation: 'delete', entity: 'user' },
  })
  async hardDelete(@Param('id') id: string): Promise<{ message: string }> {
    return APMUtils.withSpan(
      'users.hardDelete',
      async () => {
        APMUtils.addLabels({
          operation_type: 'database.hard_delete',
          entity_name: 'user',
          user_id: id,
        });

        await this.userService.hardDelete(id);
        return { message: 'User permanently deleted' };
      },
      'db.delete',
    );
  }
}
