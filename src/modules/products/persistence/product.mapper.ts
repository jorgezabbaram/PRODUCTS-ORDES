import { ProductEntity } from '../../../domain';
import { ProductSchema } from './product.schema';

export class ProductMapper {
  static toDomain(schema: ProductSchema): ProductEntity {
    return new ProductEntity(
      schema._id.toString(),
      schema.name,
      schema.sku,
      schema.picture,
      schema.price,
      schema.createdAt,
    );
  }

  static toSchema(entity: ProductEntity): Partial<ProductSchema> {
    return {
      name: entity.name,
      sku: entity.sku,
      picture: entity.picture,
      price: entity.price,
      createdAt: entity.createdAt,
    };
  }

  static toDomainList(schemas: ProductSchema[]): ProductEntity[] {
    return schemas.map(schema => this.toDomain(schema));
  }
}
