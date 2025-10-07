import {Controller, Post, Body, HttpCode, Res} from '@nestjs/common';
import {ApiTags, ApiOperation, ApiResponse} from '@nestjs/swagger';
import {Response} from 'express';
import {AuthService} from './auth.service';
import {
    InvalidCredentialsException,
    DuplicateEntityException,
    ValidationException
} from '../../common/exceptions';
import {UserEntity} from '../../domain';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {
    }

    @Post('register')
    @ApiOperation({summary: 'Registrar nuevo usuario'})
    @ApiResponse({status: 201, description: 'Usuario registrado exitosamente'})
    @ApiResponse({status: 400, description: 'Datos de entrada inválidos'})
    @ApiResponse({status: 409, description: 'El usuario ya existe'})
    async register(@Body() body: { username: string; password: string }, @Res() res: Response) {
        try {
            const userEntity = UserEntity.create(body.username, body.password);
            
            const result = await this.authService.register(userEntity.username, userEntity.password);
            
            return res.status(201).json(result);
        } catch (error) {
            if (error instanceof ValidationException) {
                return res.status(400).json({
                    statusCode: 400,
                    message: error.message,
                    error: 'Bad Request',
                });
            }
            
            if (error instanceof DuplicateEntityException) {
                return res.status(409).json({
                    statusCode: 409,
                    message: error.message,
                    error: 'Conflict',
                });
            }
            
            if (error.message && error.message.includes('ya existe')) {
                return res.status(409).json({
                    statusCode: 409,
                    message: `Usuario con username '${body.username}' ya existe`,
                    error: 'Conflict',
                });
            }
            
            return res.status(500).json({
                statusCode: 500,
                message: 'Error interno del servidor',
                error: 'Internal Server Error',
            });
        }
    }

    @Post('login')
    @HttpCode(200)
    @ApiOperation({summary: 'Iniciar sesión'})
    @ApiResponse({status: 200, description: 'Login exitoso'})
    @ApiResponse({status: 400, description: 'Datos de entrada inválidos'})
    @ApiResponse({status: 401, description: 'Credenciales inválidas'})
    async login(@Body() body: { username: string; password: string }, @Res() res: Response) {
        try {
            UserEntity.validateCredentials(body.username, body.password);

            const result = await this.authService.login(body.username, body.password);
            
            if (!result) {
                return res.status(401).json({
                    statusCode: 401,
                    message: 'Usuario o contraseña incorrectos',
                    error: 'Unauthorized',
                });
            }

            return res.status(200).json(result);
        } catch (error) {
            if (error instanceof ValidationException) {
                return res.status(400).json({
                    statusCode: 400,
                    message: error.message,
                    error: 'Bad Request',
                });
            }
            
            if (error instanceof InvalidCredentialsException) {
                return res.status(401).json({
                    statusCode: 401,
                    message: error.message,
                    error: 'Unauthorized',
                });
            }
            
            if (error.message && (
                error.message.includes('Usuario no encontrado') ||
                error.message.includes('Contraseña incorrecta')
            )) {
                return res.status(401).json({
                    statusCode: 401,
                    message: 'Usuario o contraseña incorrectos',
                    error: 'Unauthorized',
                });
            }
            
            return res.status(500).json({
                statusCode: 500,
                message: 'Error interno del servidor',
                error: 'Internal Server Error',
            });
        }
    }
}
