import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Put,
  Delete,
  Res,
  Req,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiResponse,
} from "@nestjs/swagger";
import { Response } from "express";
import { ProductsService } from "./products.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { JwtAuthGuard } from "../../common/jwt-auth.guard";
import {
  EntityNotFoundException,
  DuplicateEntityException,
  ValidationException,
} from "../../common/exceptions";

@ApiTags("products")
@Controller("products")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: "Crear producto" })
  @ApiConsumes("multipart/form-data")
  @ApiResponse({ status: 201, description: "Producto creado exitosamente" })
  @ApiResponse({ status: 400, description: "Datos de entrada inválidos" })
  @ApiResponse({ status: 409, description: "El producto ya existe" })
  @UseInterceptors(FileInterceptor("picture"))
  async create(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
    @Res() res: Response
  ) {
    const errors = [];
    if (!req.body.name) {
      errors.push({ field: "name", message: "El campo 'name' es obligatorio" });
    }
    
    if (!req.body.sku) {
      errors.push({ field: "sku", message: "El campo 'sku' es obligatorio" });
    }
    
    if (!req.body.price) {
      errors.push({ field: "price", message: "El campo 'price' es obligatorio" });
    } else {
      const priceRegex = /^\d+(\.\d+)?$/;
      if (!priceRegex.test(req.body.price)) {
        errors.push({ field: "price", message: "El campo 'price' debe ser un número válido (solo números y punto decimal)" });
      } else {
        const price = parseFloat(req.body.price);
        if (price <= 0) {
          errors.push({ field: "price", message: "El campo 'price' debe ser mayor a 0" });
        }
      }
    }
    
    if (!file) {
      errors.push({ field: "picture", message: "El campo 'picture' es obligatorio" });
    }

    if (req.body.sku) {
      const existingProduct = await this.productsService.findBySku(req.body.sku);
      if (existingProduct) {
        errors.push({ field: "sku", message: `Producto con SKU '${req.body.sku}' ya existe` });
      }
    }
    
    if (errors.length > 0) {
      const statusCode = errors.some(e => e.message.includes('ya existe')) ? 409 : 400;
      return res.status(statusCode).json({
        statusCode: statusCode,
        message: statusCode === 409 ? "Errores de validación y conflictos" : "Errores de validación",
        error: statusCode === 409 ? "Conflict" : "Bad Request",
        errors: errors
      });
    }

    const createProductDto = {
      name: req.body.name,
      sku: req.body.sku,
      price: parseFloat(req.body.price),
    };
    
    try {
      const result = await this.productsService.create(
        createProductDto,
        file?.filename
      );
      return res.status(201).json(result);
    } catch (error) {
      if (error instanceof ValidationException) {
        return res.status(400).json({
          statusCode: 400,
          message: error.message,
          error: "Bad Request",
        });
      }

      if (error instanceof DuplicateEntityException) {
        return res.status(409).json({
          statusCode: 409,
          message: error.message,
          error: "Conflict",
        });
      }

      if (error.message && error.message.includes("ya existe")) {
        return res.status(409).json({
          statusCode: 409,
          message: `Producto con SKU '${createProductDto.sku}' ya existe`,
          error: "Conflict",
        });
      }

      return res.status(500).json({
        statusCode: 500,
        message: "Error interno del servidor",
        error: "Internal Server Error",
      });
    }
  }

  @Get()
  @ApiOperation({ summary: "Listar todos los productos" })
  @ApiResponse({ status: 200, description: "Lista de productos" })
  async findAll(@Res() res: Response) {
    try {
      const result = await this.productsService.search({});
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        statusCode: 500,
        message: "Error interno del servidor",
        error: "Internal Server Error"
      });
    }
  }

  @Get("search")
  @ApiOperation({ summary: "Buscar productos con filtros" })
  @ApiResponse({ status: 200, description: "Lista de productos" })
  async search(@Query() query: any, @Res() res: Response) {
    try {
      const result = await this.productsService.search(query);
      return res.status(200).json(result);
    } catch (error) {
      console.error('Error en búsqueda de productos:', error);
      
      if (error instanceof ValidationException) {
        return res.status(400).json({
          statusCode: 400,
          message: error.message,
          error: "Bad Request",
        });
      }

      return res.status(500).json({
        statusCode: 500,
        message: "Error interno del servidor",
        error: "Internal Server Error",
        details: error.message
      });
    }
  }

  @Get(":id")
  @ApiOperation({ summary: "Obtener producto por ID" })
  @ApiResponse({ status: 200, description: "Producto encontrado" })
  @ApiResponse({ status: 404, description: "Producto no encontrado" })
  async findById(@Param("id") id: string, @Res() res: Response) {
    try {
      const product = await this.productsService.findById(id);

      if (!product) {
        return res.status(404).json({
          statusCode: 404,
          message: `Producto con ID ${id} no encontrado`,
          error: "Not Found",
        });
      }

      return res.status(200).json(product);
    } catch (error) {
      if (error instanceof EntityNotFoundException) {
        return res.status(404).json({
          statusCode: 404,
          message: error.message,
          error: "Not Found",
        });
      }

      return res.status(500).json({
        statusCode: 500,
        message: "Error interno del servidor",
        error: "Internal Server Error",
      });
    }
  }

  @Put(":id")
  @ApiOperation({ summary: "Actualizar producto" })
  @ApiResponse({
    status: 200,
    description: "Producto actualizado exitosamente",
  })
  @ApiResponse({ status: 404, description: "Producto no encontrado" })
  @ApiResponse({ status: 400, description: "Datos de entrada inválidos" })
  async update(
    @Param("id") id: string,
    @Body() updateData: any,
    @Res() res: Response
  ) {
    try {
      const result = await this.productsService.update(id, updateData);
      return res.status(200).json(result);
    } catch (error) {
      if (error instanceof ValidationException) {
        return res.status(400).json({
          statusCode: 400,
          message: error.message,
          error: "Bad Request",
        });
      }

      if (error instanceof EntityNotFoundException) {
        return res.status(404).json({
          statusCode: 404,
          message: error.message,
          error: "Not Found",
        });
      }

      return res.status(500).json({
        statusCode: 500,
        message: "Error interno del servidor",
        error: "Internal Server Error",
      });
    }
  }

  @Delete(":id")
  @ApiOperation({ summary: "Eliminar producto" })
  @ApiResponse({ status: 200, description: "Producto eliminado exitosamente" })
  @ApiResponse({ status: 404, description: "Producto no encontrado" })
  async delete(@Param("id") id: string, @Res() res: Response) {
    try {
      const result = await this.productsService.delete(id);
      return res.status(200).json(result);
    } catch (error) {
      if (error instanceof EntityNotFoundException) {
        return res.status(404).json({
          statusCode: 404,
          message: error.message,
          error: "Not Found",
        });
      }

      return res.status(500).json({
        statusCode: 500,
        message: "Error interno del servidor",
        error: "Internal Server Error",
      });
    }
  }
}
