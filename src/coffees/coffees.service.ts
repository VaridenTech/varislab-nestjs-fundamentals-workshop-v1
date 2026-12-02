import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCoffeeDto } from './dto/create-coffee.dto.js';
import { UpdateCoffeeDto } from './dto/update-coffee.dto.js';
import { Coffee } from './entities/coffee.entity.js';

@Injectable()
export class CoffeesService {
  private coffees: Coffee[] = [
    {
      id: 1,
      name: 'Shipwreck Roast',
      brand: 'Buddy Brew',
      flavors: ['chocolate', 'vanilla'],
    },
  ];
  private nextId = 2;

  findAll() {
    return this.coffees;
  }

  findOne(id: string) {
    const coffee = this.coffees.find((item) => item.id === +id);
    if (!coffee) {
      throw new NotFoundException(`Coffee #${id} not found`);
    }
    return coffee;
  }

  create(createCoffeeDto: CreateCoffeeDto) {
    const coffee: Coffee = {
      id: this.nextId++,
      name: createCoffeeDto.name,
      brand: createCoffeeDto.brand,
      flavors: createCoffeeDto.flavors,
    };
    this.coffees.push(coffee);
    return coffee;
  }

  update(id: string, updateCoffeeDto: UpdateCoffeeDto) {
    const coffee = this.findOne(id);
    Object.assign(coffee, updateCoffeeDto);
    return coffee;
  }

  remove(id: string) {
    const coffee = this.findOne(id);
    this.coffees = this.coffees.filter((item) => item.id !== coffee.id);
    return coffee;
  }
}
