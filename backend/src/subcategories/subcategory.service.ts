import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subcategory } from './subcategory.entity';

@Injectable()
export class SubcategoryService {
  constructor(
    @InjectRepository(Subcategory)
    private subcategoryRepo: Repository<Subcategory>,
  ) {}

  async findAll(): Promise<Subcategory[]> {
    return this.subcategoryRepo.find({ relations: ['category'] });
  }

  async findOne(id: number): Promise<Subcategory> {
    const subcategory = await this.subcategoryRepo.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!subcategory) {
      throw new NotFoundException(`Subcategory with id ${id} not found`);
    }
    return subcategory;
  }
}
