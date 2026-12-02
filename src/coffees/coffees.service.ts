import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCoffeeDto } from './dto/create-coffee.dto.js';
import { UpdateCoffeeDto } from './dto/update-coffee.dto.js';

@Injectable()
export class CoffeesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll({ limit = 20, offset = 0 }: PaginationQueryDto) {
    return this.prisma.coffee.findMany({
      skip: offset,
      take: limit,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const coffee = await this.prisma.coffee.findUnique({ where: { id } });
    if (!coffee) {
      throw new NotFoundException(`Coffee #${id} not found`);
    }
    return coffee;
  }

  create(createCoffeeDto: CreateCoffeeDto) {
    return this.prisma.coffee.create({ data: createCoffeeDto });
  }

  async update(id: number, updateCoffeeDto: UpdateCoffeeDto) {
    await this.findOne(id);
    return this.prisma.coffee.update({
      where: { id },
      data: updateCoffeeDto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.coffee.delete({ where: { id } });
  }
}
