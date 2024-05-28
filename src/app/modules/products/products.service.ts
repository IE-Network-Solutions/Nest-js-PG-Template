import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productsRepository: Repository<Product>,
  ) { }

  async create(createProductDto: CreateProductDto) {
    const product = this.productsRepository.create(createProductDto);
    return await this.productsRepository.save(product);
  }

  async findAll() {
    return await this.productsRepository.find();
  }

  async findOne(id: string): Promise<Product> {
    try {
      return await this.productsRepository.findOne({ where: { id: id } });
    } catch (error) { }
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    await this.productsRepository.update({ id }, updateProductDto);
    return this.productsRepository.findOne({ where: { id: id } });
  }

  async remove(id: string) {
    const doesExist = await this.productsRepository.findOne({ where: { id } });
    if (!doesExist) {
      throw new Error(`Product with id ${id} not found.`);
    }
    return await this.productsRepository.delete({ id });
  }
}
