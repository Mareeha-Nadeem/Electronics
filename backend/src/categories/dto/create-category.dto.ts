import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Category name',
    example: 'Heating Appliances',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Category image URL (optional)',
    example: '/public/images/categories/categories-02.png',
    required: false,
  })
  @IsString()
  @IsOptional()
  image?: string;
}
