import { OrderItemEntity } from './order-item.entity';
import { ValidationException } from '../../common/exceptions';

export class OrderEntity {
  constructor(
    public readonly id: string,
    public readonly clientName: string,
    public readonly products: OrderItemEntity[],
    public readonly total: number,
    public readonly createdAt: Date = new Date(),
  ) {
    this.validateClientName(clientName);
    this.validateProducts(products);
    this.validateTotal(total);
  }

  static create(
    clientName: string,
    products: OrderItemEntity[],
  ): OrderEntity {
    const total = products.reduce((sum, item) => sum + item.getTotal(), 0);
    
    return new OrderEntity(
      '',
      clientName,
      products,
      total,
      new Date(),
    );
  }

  private validateClientName(clientName: string): void {
    if (!clientName || clientName.trim().length === 0) {
      throw new ValidationException('Nombre del cliente es requerido');
    }

    if (clientName.length < 2) {
      throw new ValidationException('El nombre del cliente debe tener al menos 2 caracteres');
    }

    if (clientName.length > 100) {
      throw new ValidationException('El nombre del cliente no puede tener más de 100 caracteres');
    }

    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\-\.]+$/.test(clientName)) {
      throw new ValidationException('El nombre del cliente solo puede contener letras, espacios, guiones y puntos');
    }
  }

  private validateProducts(products: OrderItemEntity[]): void {
    if (!products || !Array.isArray(products)) {
      throw new ValidationException('Los productos deben ser un array');
    }

    if (products.length === 0) {
      throw new ValidationException('La orden debe tener al menos un producto');
    }

    if (products.length > 50) {
      throw new ValidationException('La orden no puede tener más de 50 productos');
    }

    const productIds = products.map(item => item.productId);
    const uniqueProductIds = new Set(productIds);
    if (productIds.length !== uniqueProductIds.size) {
      throw new ValidationException('No se pueden agregar productos duplicados en la misma orden');
    }
  }

  private validateTotal(total: number): void {
    if (total === undefined || total === null) {
      throw new ValidationException('Total es requerido');
    }

    if (typeof total !== 'number') {
      throw new ValidationException('El total debe ser un número');
    }

    if (total <= 0) {
      throw new ValidationException('El total debe ser mayor a 0');
    }

  }

  withId(id: string): OrderEntity {
    return new OrderEntity(
      id,
      this.clientName,
      this.products,
      this.total,
      this.createdAt,
    );
  }

  updateClientName(clientName: string): OrderEntity {
    return new OrderEntity(
      this.id,
      clientName,
      this.products,
      this.total,
      this.createdAt,
    );
  }

  updateProducts(products: OrderItemEntity[]): OrderEntity {
    const total = products.reduce((sum, item) => sum + item.getTotal(), 0);
    
    return new OrderEntity(
      this.id,
      this.clientName,
      products,
      total,
      this.createdAt,
    );
  }
}
