import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { SubcategoryService } from './subcategory.service';
import { Subcategory } from './subcategory.entity';

@Controller('subcategories')
export class SubcategoryController {
  constructor(private readonly subcategoryService: SubcategoryService) {}

  @Get()
  async getAll(): Promise<Subcategory[]> {
    return this.subcategoryService.findAll();
  }

  @Get(':id')
  async getOne(@Param('id', ParseIntPipe) id: number): Promise<Subcategory> {
    return this.subcategoryService.findOne(id);
  }
}
