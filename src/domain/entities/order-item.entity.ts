import { ValidationException } from '../../common/exceptions';

export class OrderItemEntity {
  constructor(
    public readonly productId: string,
    public readonly quantity: number,
    public readonly price: number,
  ) {
    this.validateProductId(productId);
    this.validateQuantity(quantity);
    this.validatePrice(price);
  }

  static create(
    productId: string,
    quantity: number,
    price: number,
  ): OrderItemEntity {
    return new OrderItemEntity(productId, quantity, price);
  }

  private validateProductId(productId: string): void {
    if (!productId || productId.trim().length === 0) {
      throw new ValidationException('ID del producto es requerido');
    }

    if (productId.length < 1) {
      throw new ValidationException('ID del producto no puede estar vacío');
    }
  }

  private validateQuantity(quantity: number): void {
    if (quantity === undefined || quantity === null) {
      throw new ValidationException('Cantidad es requerida');
    }

    if (typeof quantity !== 'number') {
      throw new ValidationException('La cantidad debe ser un número');
    }

    if (quantity <= 0) {
      throw new ValidationException('La cantidad debe ser mayor a 0');
    }

    if (quantity > 1000) {
      throw new ValidationException('La cantidad no puede ser mayor a 1000');
    }

    if (!Number.isInteger(quantity)) {
      throw new ValidationException('La cantidad debe ser un número entero');
    }
  }

  private validatePrice(price: number): void {
    if (price === undefined || price === null) {
      throw new ValidationException('Precio es requerido');
    }

    if (typeof price !== 'number') {
      throw new ValidationException('El precio debe ser un número');
    }

    if (price <= 0) {
      throw new ValidationException('El precio debe ser mayor a 0');
    }


  }

  getTotal(): number {
    return this.quantity * this.price;
  }
}
