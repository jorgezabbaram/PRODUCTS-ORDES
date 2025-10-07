import { ValidationException } from '../../common/exceptions';

export class ProductEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly sku: string,
    public readonly picture?: string,
    public readonly price: number = 0,
    public readonly createdAt: Date = new Date(),
  ) {
    this.validateName(name);
    this.validateSku(sku);
    this.validatePrice(price);
    this.validatePicture(picture);
  }

  static create(
    name: string,
    sku: string,
    price: number,
    picture?: string,
  ): ProductEntity {
    return new ProductEntity(
      '',
      name,
      sku,
      picture,
      price,
      new Date(),
    );
  }

  private validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new ValidationException('Nombre del producto es requerido');
    }

    if (name.length < 2) {
      throw new ValidationException('El nombre debe tener al menos 2 caracteres');
    }

    if (name.length > 100) {
      throw new ValidationException('El nombre no puede tener más de 100 caracteres');
    }
  }

  private validateSku(sku: string): void {
    if (!sku || sku.trim().length === 0) {
      throw new ValidationException('SKU del producto es requerido');
    }

    if (sku.length < 3) {
      throw new ValidationException('El SKU debe tener al menos 3 caracteres');
    }

    if (sku.length > 20) {
      throw new ValidationException('El SKU no puede tener más de 20 caracteres');
    }

    if (!/^[A-Z0-9-_]+$/.test(sku)) {
      throw new ValidationException('El SKU solo puede contener letras mayúsculas, números, guiones y guiones bajos');
    }
  }

  private validatePrice(price: number): void {
    if (price === undefined || price === null) {
      throw new ValidationException('Precio del producto es requerido');
    }

    if (typeof price !== 'number') {
      throw new ValidationException('El precio debe ser un número');
    }

    if (price <= 0) {
      throw new ValidationException('El precio debe ser mayor a 0');
    }
  }

  private validatePicture(picture?: string): void {
    if (picture !== undefined && picture !== null && picture.trim().length > 0) {
      if (picture.length > 255) {
        throw new ValidationException('El nombre del archivo de imagen no puede tener más de 255 caracteres');
      }

      const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
      const hasValidExtension = allowedExtensions.some(ext => 
        picture.toLowerCase().endsWith(ext)
      );

      if (!hasValidExtension) {
        throw new ValidationException('El archivo de imagen debe tener una extensión válida (.jpg, .jpeg, .png, .gif, .webp)');
      }
    }
  }

  withId(id: string): ProductEntity {
    return new ProductEntity(
      id,
      this.name,
      this.sku,
      this.picture,
      this.price,
      this.createdAt,
    );
  }

  withPicture(picture: string): ProductEntity {
    return new ProductEntity(
      this.id,
      this.name,
      this.sku,
      picture,
      this.price,
      this.createdAt,
    );
  }

  updateName(name: string): ProductEntity {
    return new ProductEntity(
      this.id,
      name,
      this.sku,
      this.picture,
      this.price,
      this.createdAt,
    );
  }

  updateSku(sku: string): ProductEntity {
    return new ProductEntity(
      this.id,
      this.name,
      sku,
      this.picture,
      this.price,
      this.createdAt,
    );
  }

  updatePrice(price: number): ProductEntity {
    return new ProductEntity(
      this.id,
      this.name,
      this.sku,
      this.picture,
      price,
      this.createdAt,
    );
  }
}
