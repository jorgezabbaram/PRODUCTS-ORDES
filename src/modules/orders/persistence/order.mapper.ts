import { OrderEntity } from '../../../domain';
import { OrderSchema, OrderItemSchema } from './order.schema';
import {OrderItemEntity} from "../../../domain";

export class OrderItemMapper {
  static toDomain(schema: OrderItemSchema): OrderItemEntity {
    return new OrderItemEntity(
      schema.productId.toString(),
      schema.quantity,
      schema.price,
    );
  }

  static toSchema(entity: OrderItemEntity): OrderItemSchema {
    return {
      productId: entity.productId as any,
      quantity: entity.quantity,
      price: entity.price,
    };
  }

  static toDomainList(schemas: OrderItemSchema[]): OrderItemEntity[] {
    return schemas.map(schema => this.toDomain(schema));
  }
}

export class OrderMapper {
  static toDomain(schema: OrderSchema): OrderEntity {
    return new OrderEntity(
      schema._id.toString(),
      schema.clientName,
      OrderItemMapper.toDomainList(schema.products),
      schema.total,
      schema.createdAt,
    );
  }

  static toSchema(entity: OrderEntity): Partial<OrderSchema> {
    return {
      clientName: entity.clientName,
      products: entity.products.map(item => OrderItemMapper.toSchema(item)),
      total: entity.total,
      createdAt: entity.createdAt,
    };
  }

  static toDomainList(schemas: OrderSchema[]): OrderEntity[] {
    return schemas.map(schema => this.toDomain(schema));
  }
}
