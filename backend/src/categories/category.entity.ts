import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ name: 'categories' }) // table ka naam exactly waise hi rakhna
export class Category {
  @PrimaryGeneratedColumn({ name: 'category_id' }) // auto increment
  id: number;

  @Column({ name: 'category_name', type: 'varchar', nullable: false })
name: string;


  @CreateDateColumn({ name: 'created_at', type: 'datetime' }) // automatically set when inserted
  createdAt: Date;
}
