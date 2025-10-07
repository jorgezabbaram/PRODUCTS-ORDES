import {Injectable} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model, SortOrder} from 'mongoose';
import {ProductEntity} from '../../domain';
import {ProductSchema} from './persistence/product.schema';
import {ProductMapper} from './persistence/product.mapper';
import {CreateProductDto} from './dto/create-product.dto';
import { EntityNotFoundException, DuplicateEntityException } from '../../common/exceptions';

@Injectable()
export class ProductsService {
    constructor(@InjectModel(ProductSchema.name) private productModel: Model<ProductSchema>) {
    }

    async create(createProductDto: CreateProductDto, picture?: string): Promise<ProductEntity> {
        const existingProduct = await this.productModel.findOne({ sku: createProductDto.sku });
        if (existingProduct) {
            throw new DuplicateEntityException('Producto', 'sku', createProductDto.sku);
        }

        const productEntity = ProductEntity.create(
            createProductDto.name,
            createProductDto.sku,
            createProductDto.price,
            picture,
        );

        const productSchema = ProductMapper.toSchema(productEntity);
        const savedProduct = await new this.productModel(productSchema).save();

        return ProductMapper.toDomain(savedProduct);
    }

    async findById(id: string): Promise<ProductEntity | null> {
        const product = await this.productModel.findById(id);
        return product ? ProductMapper.toDomain(product) : null;
    }

    async findBySku(sku: string): Promise<ProductEntity | null> {
        const product = await this.productModel.findOne({ sku });
        return product ? ProductMapper.toDomain(product) : null;
    }

    async update(id: string, updateData: any): Promise<ProductEntity> {
        const existingProduct = await this.findById(id);
        if (!existingProduct) {
            throw new EntityNotFoundException('Producto', id);
        }

        const updatedEntity = existingProduct
            .updateName(updateData.name || existingProduct.name)
            .updateSku(updateData.sku || existingProduct.sku)
            .updatePrice(updateData.price || existingProduct.price)
            .withPicture(updateData.picture || existingProduct.picture);

        const productSchema = ProductMapper.toSchema(updatedEntity);
        const updatedProduct = await this.productModel.findByIdAndUpdate(
            id,
            productSchema,
            { new: true }
        );

        return ProductMapper.toDomain(updatedProduct);
    }

    async delete(id: string): Promise<{ message: string; deletedProduct: ProductEntity }> {
        const existingProduct = await this.findById(id);
        if (!existingProduct) {
            throw new EntityNotFoundException('Producto', id);
        }

        await this.productModel.findByIdAndDelete(id);

        return {
            message: 'Producto eliminado exitosamente',
            deletedProduct: existingProduct
        };
    }

    async search(query: any): Promise<{ products: ProductEntity[]; total: number }> {
        const {page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc', name, sku, minPrice, maxPrice} = query;

        const filter: any = {};
        if (name) filter.name = new RegExp(name, 'i');
        if (sku) filter.sku = sku;
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        const sort: { [p: string]: SortOrder | { $meta: any } } = {[sortBy]: sortOrder === 'desc' ? -1 : 1};
        const skip = (page - 1) * limit;

        const products = await this.productModel
            .find(filter)
            .sort(sort)
            .skip(skip)
            .limit(Number(limit));

        const total = await this.productModel.countDocuments(filter);

        return {products: ProductMapper.toDomainList(products), total};
    }
}
