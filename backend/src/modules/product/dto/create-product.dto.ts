import { IsString, IsNumber, IsEnum, IsOptional, Min, IsObject, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductCategory } from '@common/enums';

export class CreateProductDto {
  @ApiProperty({ description: 'Unique SKU (Stock Keeping Unit)' })
  @IsString()
  @MaxLength(50)
  sku: string;

  @ApiPropertyOptional({ description: 'Product barcode (EAN/UPC)' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  barcode?: string;

  @ApiProperty({ description: 'Product name' })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional({ description: 'Product description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: ProductCategory, description: 'Product category' })
  @IsEnum(ProductCategory)
  category: ProductCategory;

  @ApiProperty({ description: 'Selling price', example: 29.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ description: 'Cost price', example: 20.00 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  cost?: number;

  @ApiProperty({ description: 'Initial stock quantity', default: 0 })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiPropertyOptional({ description: 'Tax rate (e.g., "7%", "0%")' })
  @IsString()
  @IsOptional()
  taxRate?: string;

  @ApiPropertyOptional({ description: 'Additional metadata as JSON' })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
