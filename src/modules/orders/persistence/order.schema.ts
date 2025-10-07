import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema()
export class OrderItemSchema {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  productId: Types.ObjectId;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  price: number;
}

@Schema()
export class OrderSchema extends Document {
  @Prop({ required: true })
  clientName: string;

  @Prop({ required: true })
  total: number;

  @Prop([OrderItemSchema])
  products: OrderItemSchema[];

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const OrderSchemaFactory = SchemaFactory.createForClass(OrderSchema);
