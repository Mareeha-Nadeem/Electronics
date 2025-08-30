import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubcategoryModule } from './subcategories/subcategory.module';
import { CategoryModule } from './categories/category.module';
@Module({
  imports: [ TypeOrmModule.forRoot({
  type: 'mssql',
  host: 'localhost',
  port: 1433,
  database: 'Electronicsdb',
  username: 'mareeha', 
  password: 'mareeha1234', 
  extra: {
    trustServerCertificate: true,
  },
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  synchronize: false, // disable auto-sync to prevent accidental data loss
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
  migrations: [__dirname + '/migrations/*{.ts,.js}'], // add your migrations folder
  migrationsRun: true, // automatically runs pending migrations on app start (optional)
}),
    CategoryModule,
    SubcategoryModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
