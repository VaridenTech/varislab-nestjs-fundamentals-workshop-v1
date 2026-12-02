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
      include: { flavors: true },
    });
  }

  async findOne(id: number) {
    const coffee = await this.prisma.coffee.findUnique({
      where: { id },
      include: { flavors: true },
    });
    if (!coffee) {
      throw new NotFoundException(`Coffee #${id} not found`);
    }
    return coffee;
  }

  create(createCoffeeDto: CreateCoffeeDto) {
    const { flavors, ...coffeeData } = createCoffeeDto;
    return this.prisma.coffee.create({
      data: {
        ...coffeeData,
        flavors: {
          connectOrCreate: this.connectOrCreateFlavors(flavors),
        },
      },
      include: { flavors: true },
    });
  }

  async update(id: number, updateCoffeeDto: UpdateCoffeeDto) {
    await this.findOne(id);
    const { flavors, ...coffeeData } = updateCoffeeDto;
    return this.prisma.coffee.update({
      where: { id },
      data: {
        ...coffeeData,
        flavors: flavors && {
          set: [],
          connectOrCreate: this.connectOrCreateFlavors(flavors),
        },
      },
      include: { flavors: true },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.coffee.delete({ where: { id } });
  }

  private connectOrCreateFlavors(names: string[]) {
    return names.map((name) => ({
      where: { name },
      create: { name },
    }));
  }
}
