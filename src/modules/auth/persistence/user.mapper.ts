import { UserEntity } from '../../../domain';
import { UserSchema } from './user.schema';

export class UserMapper {
  static toDomain(schema: UserSchema): UserEntity {
    return new UserEntity(
      schema._id.toString(),
      schema.username,
      schema.password,
    );
  }

  static toSchema(entity: UserEntity): Partial<UserSchema> {
    return {
      username: entity.username,
      password: entity.password,
    };
  }

  static toDomainList(schemas: UserSchema[]): UserEntity[] {
    return schemas.map(schema => this.toDomain(schema));
  }
}
