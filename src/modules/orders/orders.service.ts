import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OrderEntity} from '../../domain';
import { OrderSchema } from './persistence/order.schema';
import { OrderMapper } from './persistence/order.mapper';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ProductsService } from '../products/products.service';
import {OrderItemEntity} from "../../domain";
import { EntityNotFoundException } from '../../common/exceptions';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(OrderSchema.name) private orderModel: Model<OrderSchema>,
    private productsService: ProductsService,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<OrderEntity> {
    const orderItems: OrderItemEntity[] = [];

    for (const item of createOrderDto.products) {
      const product = await this.productsService.findById(item.productId);
      if (!product) throw new Error(`Producto ${item.productId} no encontrado`);
      
      const orderItem = OrderItemEntity.create(
        product.id,
        item.quantity,
        product.price,
      );
      
      orderItems.push(orderItem);
    }

    const orderEntity = OrderEntity.create(
      createOrderDto.clientName,
      orderItems,
    );

    const orderSchema = OrderMapper.toSchema(orderEntity);
    const savedOrder = await new this.orderModel(orderSchema).save();
    
    return OrderMapper.toDomain(savedOrder);
  }

  async findById(id: string): Promise<OrderEntity | null> {
    const order = await this.orderModel.findById(id);
    return order ? OrderMapper.toDomain(order) : null;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto): Promise<OrderEntity> {
    const existingOrder = await this.findById(id);
    if (!existingOrder) {
      throw new EntityNotFoundException('Orden', id);
    }

    let orderEntity = existingOrder;

    if (updateOrderDto.clientName) {
      orderEntity = orderEntity.updateClientName(updateOrderDto.clientName);
    }

    if (updateOrderDto.products) {
      const orderItems: OrderItemEntity[] = [];

      for (const item of updateOrderDto.products) {
        const product = await this.productsService.findById(item.productId);
        if (!product) throw new Error(`Producto ${item.productId} no encontrado`);
        
        const orderItem = OrderItemEntity.create(
          product.id,
          item.quantity,
          product.price,
        );
        
        orderItems.push(orderItem);
      }

      orderEntity = orderEntity.updateProducts(orderItems);
    }

    const updatedSchema = OrderMapper.toSchema(orderEntity);
    const savedOrder = await this.orderModel.findByIdAndUpdate(id, updatedSchema, { new: true });
    
    return OrderMapper.toDomain(savedOrder);
  }

  async delete(id: string): Promise<{ message: string; deletedOrder: OrderEntity }> {
    const existingOrder = await this.findById(id);
    if (!existingOrder) {
      throw new EntityNotFoundException('Orden', id);
    }

    await this.orderModel.findByIdAndDelete(id);

    return {
      message: 'Orden eliminada exitosamente',
      deletedOrder: existingOrder
    };
  }

  async getTotalSoldLastMonth(): Promise<number> {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const result = await this.orderModel.aggregate([
      { $match: { createdAt: { $gte: lastMonth } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);

    return result[0]?.total || 0;
  }

  async getHighestOrder(): Promise<OrderEntity | null> {
    const orderSchema = await this.orderModel.findOne().sort({ total: -1 });
    return orderSchema ? OrderMapper.toDomain(orderSchema) : null;
  }

  async findAll(): Promise<OrderEntity[]> {
    const orders = await this.orderModel.find().sort({ createdAt: -1 });
    return OrderMapper.toDomainList(orders);
  }
}
