import {
  IsString,
  IsInt,
  IsOptional,
  Min,
  Max,
  Matches,
  IsBoolean,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsAfterCheckIn } from '../../common/validators/date-order.validator';

export class SearchQueryDto {
  @ApiProperty({
    description: 'City code (e.g., PRG, NYC)',
    example: 'PRG',
  })
  @IsString()
  city: string;

  @ApiProperty({
    description: 'Check-in date in YYYY-MM-DD format',
    example: '2025-11-10',
  })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'checkIn must be in YYYY-MM-DD format',
  })
  checkIn: string;

  @ApiProperty({
    description: 'Check-out date in YYYY-MM-DD format',
    example: '2025-11-12',
  })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'checkOut must be in YYYY-MM-DD format',
  })
  @IsAfterCheckIn({
    message: 'checkOut date must be after checkIn date',
  })
  checkOut: string;

  @ApiProperty({
    description: 'Number of adults',
    example: 2,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  adults: number;

  @ApiPropertyOptional({
    description: 'ISO 4217 currency code',
    example: 'USD',
    default: 'USD',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.toUpperCase() || 'USD')
  currency: string = 'USD';

  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({
    description: 'Number of results per page',
    example: 20,
    minimum: 1,
    maximum: 100,
    default: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20;

  @ApiPropertyOptional({
    description: 'Simulate delay in milliseconds (for testing)',
    example: 2000,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  delayMs?: number;

  @ApiPropertyOptional({
    description: 'Simulate failure (for testing)',
    example: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  fail?: boolean = false;
}
