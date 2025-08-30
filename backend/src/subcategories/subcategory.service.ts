import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subcategory } from './subcategory.entity';
import { CreateSubcategoryDto } from './dto/create-subcategory.dto';
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto';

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
    if (!subcategory) throw new NotFoundException(`Subcategory with id ${id} not found`);
    return subcategory;
  }

  // Create subcategory
  async create(dto: CreateSubcategoryDto): Promise<Subcategory> {
    const subcategory = this.subcategoryRepo.create({
      name: dto.name,
      category: { id: dto.categoryId } as any, // reference only
    });
    return this.subcategoryRepo.save(subcategory);
  }

  // Update subcategory
  async update(id: number, dto: UpdateSubcategoryDto): Promise<Subcategory> {
    const subcategory = await this.findOne(id); // throws if not found
    if (dto.name) subcategory.name = dto.name;
    if (dto.categoryId) subcategory.category = { id: dto.categoryId } as any;
    return this.subcategoryRepo.save(subcategory);
  }

  // Delete subcategory
  async remove(id: number): Promise<void> {
    const subcategory = await this.findOne(id);
    await this.subcategoryRepo.remove(subcategory);
  }
}
