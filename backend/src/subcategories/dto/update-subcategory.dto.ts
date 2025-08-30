import { IsOptional, IsString, IsInt } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSubcategoryDto {
  @ApiPropertyOptional({
    description: 'Subcategory name',
    example: 'Laptops',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'ID of the parent category',
    example: 2,
  })
  @IsInt()
  @IsOptional()
  categoryId?: number;
}
