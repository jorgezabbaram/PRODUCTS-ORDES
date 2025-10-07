import { ValidationException } from '../../common/exceptions';

export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly username: string,
    public readonly password: string,
  ) {
    this.validateUsername(username);
    this.validatePassword(password);
  }

  static create(
    username: string,
    password: string,
  ): UserEntity {
    return new UserEntity(
      '',
      username,
      password,
    );
  }

  private validateUsername(username: string): void {
    if (!username || username.trim().length === 0) {
      throw new ValidationException('Username es requerido');
    }

    if (username.length < 3) {
      throw new ValidationException('Username debe tener al menos 3 caracteres');
    }

    if (username.length > 50) {
      throw new ValidationException('Username no puede tener más de 50 caracteres');
    }

    // Validar que solo contenga caracteres alfanuméricos y guiones bajos
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      throw new ValidationException('Username solo puede contener letras, números y guiones bajos');
    }
  }

  private validatePassword(password: string): void {
    if (!password || password.length === 0) {
      throw new ValidationException('Password es requerido');
    }

    if (password.length < 6) {
      throw new ValidationException('Password debe tener al menos 6 caracteres');
    }

    if (password.length > 100) {
      throw new ValidationException('Password no puede tener más de 100 caracteres');
    }
  }

  withId(id: string): UserEntity {
    return new UserEntity(
      id,
      this.username,
      this.password,
    );
  }

  static validateCredentials(username: string, password: string): void {
    if (!username || !password) {
      throw new ValidationException('Username y password son requeridos');
    }
  }
}
