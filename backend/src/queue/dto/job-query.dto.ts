import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { JobStatus } from '../../common/interfaces/job.interface';

export class JobQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by job status',
    enum: ['waiting', 'active', 'completed', 'failed', 'delayed'],
  })
  @IsEnum(['waiting', 'active', 'completed', 'failed', 'delayed'])
  @IsOptional()
  status?: JobStatus;

  @ApiPropertyOptional({
    description: 'Maximum number of jobs to return',
    default: 50,
    minimum: 1,
    maximum: 200,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(200)
  limit?: number = 50;
}
