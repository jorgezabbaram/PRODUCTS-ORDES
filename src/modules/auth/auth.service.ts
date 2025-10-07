import {BadRequestException, Injectable} from '@nestjs/common';
import {JwtService} from '@nestjs/jwt';
import {InjectModel} from '@nestjs/mongoose';
import {Model} from 'mongoose';
import * as bcrypt from 'bcryptjs';
import {UserEntity} from '../../domain';
import {UserSchema} from './persistence/user.schema';
import {UserMapper} from './persistence/user.mapper';
import {InvalidCredentialsException} from "../../common/exceptions";

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(UserSchema.name) private userModel: Model<UserSchema>,
        private jwtService: JwtService,
    ) {
    }

    async register(username: string, password: string) {
        const userExist = await this.userModel.findOne({username}).exec();
        if (userExist) {
            throw new BadRequestException("El usuario ya existe");
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const userEntity = UserEntity.create(username, hashedPassword);
        const userSchema = UserMapper.toSchema(userEntity);
        await new this.userModel(userSchema).save();
        return {message: 'Usuario registrado exitosamente'};
    }

    async login(username: string, password: string) {
        UserEntity.validateCredentials(username, password);
        const userSchema = await this.userModel.findOne({username});
        if (userSchema && await bcrypt.compare(password, userSchema.password)) {
            const payload = {username: userSchema.username, sub: userSchema._id};
            return {access_token: this.jwtService.sign(payload)};
        }
        throw new InvalidCredentialsException('Credenciales inválidas');
    }

    async validateUser(payload: any): Promise<UserEntity | null> {
        const userSchema = await this.userModel.findById(payload.sub);
        return userSchema ? UserMapper.toDomain(userSchema) : null;
    }
}
