import { Controller, Get, Post, Put, Body, Param, UseGuards, Delete, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import {
  EntityNotFoundException, 
  ValidationException 
} from '../../common/exceptions';

@ApiTags('orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear orden' })
  @ApiResponse({ status: 201, description: 'Orden creada exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  async create(@Body() createOrderDto: CreateOrderDto, @Res() res: Response) {
    try {
      const result = await this.ordersService.create(createOrderDto);
      return res.status(201).json(result);
    } catch (error) {
      if (error instanceof ValidationException) {
        return res.status(400).json({
          statusCode: 400,
          message: error.message,
          error: 'Bad Request',
        });
      }
      
      if (error instanceof EntityNotFoundException) {
        return res.status(404).json({
          statusCode: 404,
          message: error.message,
          error: 'Not Found',
        });
      }
      
      if (error.message && error.message.includes('no encontrado')) {
        return res.status(404).json({
          statusCode: 404,
          message: 'Producto no encontrado',
          error: 'Not Found',
        });
      }
      
      return res.status(500).json({
        statusCode: 500,
        message: 'Error interno del servidor',
        error: 'Internal Server Error',
      });
    }
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las órdenes' })
  @ApiResponse({ status: 200, description: 'Lista de órdenes' })
  async findAll(@Res() res: Response) {
    try {
      const orders = await this.ordersService.findAll();
      return res.status(200).json(orders);
    } catch (error) {
      return res.status(500).json({
        statusCode: 500,
        message: 'Error interno del servidor',
        error: 'Internal Server Error',
      });
    }
  }

  @Get('stats/total-last-month')
  @ApiOperation({ summary: 'Total vendido último mes' })
  @ApiResponse({ status: 200, description: 'Estadísticas obtenidas exitosamente' })
  async getTotalSoldLastMonth(@Res() res: Response) {
    try {
      const total = await this.ordersService.getTotalSoldLastMonth();
      return res.status(200).json({ total });
    } catch (error) {
      return res.status(500).json({
        statusCode: 500,
        message: 'Error interno del servidor',
        error: 'Internal Server Error',
      });
    }
  }

  @Get('stats/highest-order')
  @ApiOperation({ summary: 'Orden con mayor monto' })
  @ApiResponse({ status: 200, description: 'Estadísticas obtenidas exitosamente' })
  @ApiResponse({ status: 404, description: 'No hay órdenes registradas' })
  async getHighestOrder(@Res() res: Response) {
    try {
      const highestOrder = await this.ordersService.getHighestOrder();
      
      if (!highestOrder) {
        return res.status(404).json({
          statusCode: 404,
          message: 'Órdenes no encontrado',
          error: 'Not Found',
        });
      }

      return res.status(200).json(highestOrder);
    } catch (error) {
      if (error instanceof EntityNotFoundException) {
        return res.status(404).json({
          statusCode: 404,
          message: error.message,
          error: 'Not Found',
        });
      }
      
      return res.status(500).json({
        statusCode: 500,
        message: 'Error interno del servidor',
        error: 'Internal Server Error',
      });
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener orden por ID' })
  @ApiResponse({ status: 200, description: 'Orden encontrada' })
  @ApiResponse({ status: 404, description: 'Orden no encontrada' })
  async findById(@Param('id') id: string, @Res() res: Response) {
    try {
      const order = await this.ordersService.findById(id);
      
      if (!order) {
        return res.status(404).json({
          statusCode: 404,
          message: `Orden con ID ${id} no encontrado`,
          error: 'Not Found',
        });
      }

      return res.status(200).json(order);
    } catch (error) {
      if (error instanceof EntityNotFoundException) {
        return res.status(404).json({
          statusCode: 404,
          message: error.message,
          error: 'Not Found',
        });
      }
      
      return res.status(500).json({
        statusCode: 500,
        message: 'Error interno del servidor',
        error: 'Internal Server Error',
      });
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar orden' })
  @ApiResponse({ status: 200, description: 'Orden actualizada exitosamente' })
  @ApiResponse({ status: 404, description: 'Orden no encontrada' })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos' })
  async update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto, @Res() res: Response) {
    try {
      const result = await this.ordersService.update(id, updateOrderDto);
      return res.status(200).json(result);
    } catch (error) {
      if (error instanceof ValidationException) {
        return res.status(400).json({
          statusCode: 400,
          message: error.message,
          error: 'Bad Request',
        });
      }
      
      if (error instanceof EntityNotFoundException) {
        return res.status(404).json({
          statusCode: 404,
          message: error.message,
          error: 'Not Found',
        });
      }
      
      return res.status(500).json({
        statusCode: 500,
        message: 'Error interno del servidor',
        error: 'Internal Server Error',
      });
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar orden' })
  @ApiResponse({ status: 200, description: 'Orden eliminada exitosamente' })
  @ApiResponse({ status: 404, description: 'Orden no encontrada' })
  async delete(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.ordersService.delete(id);
      return res.status(200).json(result);
    } catch (error) {
      if (error instanceof EntityNotFoundException) {
        return res.status(404).json({
          statusCode: 404,
          message: error.message,
          error: 'Not Found',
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
