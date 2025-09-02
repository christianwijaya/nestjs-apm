import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { APMUtils } from '../utils/apm.utils';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return APMUtils.withSpan(
      'UserService.findAll',
      async () => {
        APMUtils.addLabels({
          db_operation: 'findAll',
          db_table: 'users',
          service: 'UserService',
        });

        return this.userRepository.find();
      },
      'db.query',
    );
  }

  async findOne(id: string): Promise<User | null> {
    return APMUtils.withSpan(
      'UserService.findOne',
      async () => {
        APMUtils.addLabels({
          db_operation: 'findOne',
          db_table: 'users',
          user_id: id,
          service: 'UserService',
        });

        return this.userRepository.findOne({ where: { id } });
      },
      'db.query',
    );
  }

  async findByEmail(email: string): Promise<User | null> {
    return APMUtils.withSpan(
      'UserService.findByEmail',
      async () => {
        APMUtils.addLabels({
          db_operation: 'findByEmail',
          db_table: 'users',
          user_email: email,
          service: 'UserService',
        });

        return this.userRepository.findOne({ where: { email } });
      },
      'db.query',
    );
  }

  async create(userData: Partial<User>): Promise<User> {
    return APMUtils.withSpan(
      'UserService.create',
      async () => {
        APMUtils.addLabels({
          db_operation: 'create',
          db_table: 'users',
          user_email: userData.email || 'unknown',
          service: 'UserService',
        });

        const user = this.userRepository.create(userData);
        const savedUser = await this.userRepository.save(user);

        APMUtils.addLabels({ user_id: savedUser.id });
        return savedUser;
      },
      'db.insert',
    );
  }

  async update(id: string, userData: Partial<User>): Promise<User | null> {
    return APMUtils.withSpan(
      'UserService.update',
      async () => {
        APMUtils.addLabels({
          db_operation: 'update',
          db_table: 'users',
          user_id: id,
          service: 'UserService',
        });

        await this.userRepository.update(id, userData);
        return this.findOne(id);
      },
      'db.update',
    );
  }

  async softDelete(id: string): Promise<void> {
    return APMUtils.withSpan(
      'UserService.softDelete',
      async () => {
        APMUtils.addLabels({
          db_operation: 'softDelete',
          db_table: 'users',
          user_id: id,
          service: 'UserService',
        });

        await this.userRepository.softDelete(id);
      },
      'db.delete',
    );
  }

  async hardDelete(id: string): Promise<void> {
    return APMUtils.withSpan(
      'UserService.hardDelete',
      async () => {
        APMUtils.addLabels({
          db_operation: 'hardDelete',
          db_table: 'users',
          user_id: id,
          service: 'UserService',
        });

        await this.userRepository.delete(id);
      },
      'db.delete',
    );
  }
}
