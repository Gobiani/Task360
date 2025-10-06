import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SearchQueryDto } from './dto/search-query.dto';
import { SearchResponseDto } from './dto/search-response.dto';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({
    summary: 'Search for hotels',
    description:
      'Aggregates hotel search results from multiple suppliers with deduplication, sorting, and pagination',
  })
  @ApiResponse({
    status: 200,
    description: 'Successful search results',
    type: SearchResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid query parameters',
  })
  @ApiQuery({ name: 'city', required: true, example: 'PRG' })
  @ApiQuery({ name: 'checkIn', required: true, example: '2025-11-10' })
  @ApiQuery({ name: 'checkOut', required: true, example: '2025-11-12' })
  @ApiQuery({ name: 'adults', required: true, example: 2 })
  @ApiQuery({ name: 'currency', required: false, example: 'USD' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'pageSize', required: false, example: 20 })
  @ApiQuery({ name: 'delayMs', required: false, description: 'Simulate delay (testing)' })
  @ApiQuery({ name: 'fail', required: false, description: 'Simulate failure (testing)' })
  async search(@Query() query: SearchQueryDto): Promise<SearchResponseDto> {
    return this.searchService.search(query);
  }
}
