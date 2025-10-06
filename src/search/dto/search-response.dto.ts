import { ApiProperty } from '@nestjs/swagger';
import { Hotel } from '../interfaces/hotel.interface';

export class SearchMetaDto {
  @ApiProperty({ description: 'Total number of results', example: 134 })
  total: number;

  @ApiProperty({ description: 'Current page number', example: 1 })
  page: number;

  @ApiProperty({ description: 'Results per page', example: 20 })
  pageSize: number;

  @ApiProperty({ description: 'Currency of prices', example: 'USD' })
  currency: string;

  @ApiProperty({
    description: 'Whether some suppliers failed',
    example: false,
  })
  partialFailure: boolean;

  @ApiProperty({
    description: 'Error messages from failed suppliers',
    example: [],
    type: [String],
  })
  errors: string[];

  @ApiProperty({
    description: 'Request processing time in milliseconds',
    example: 145,
  })
  elapsedMs: number;
}

export class SearchResponseDto {
  @ApiProperty({ type: SearchMetaDto })
  meta: SearchMetaDto;

  @ApiProperty({
    description: 'Array of hotel results',
    type: 'array',
    items: { type: 'object' },
  })
  data: Hotel[];
}
