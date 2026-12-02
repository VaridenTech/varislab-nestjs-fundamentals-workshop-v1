import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class CreateCoffeeDto {
  @ApiProperty({
    description: 'The name of a coffee.',
    example: 'Shipwreck Roast',
  })
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @ApiProperty({
    description: 'The brand of a coffee.',
    example: 'Buddy Brew',
  })
  @IsString()
  @IsNotEmpty()
  readonly brand: string;

  @ApiProperty({
    description: 'The flavors of a coffee.',
    example: ['chocolate', 'vanilla'],
  })
  @IsArray()
  @IsString({ each: true })
  readonly flavors: string[];
}
