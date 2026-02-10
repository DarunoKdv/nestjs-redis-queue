import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsObject,
  IsOptional,
  IsNumber,
  IsEnum,
  Min,
  Max,
} from 'class-validator';

export class CreateJobDto {
  @ApiProperty({
    description: 'Job name/type identifier',
    example: 'send-welcome-email',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Job payload data',
    example: { to: 'user@example.com', subject: 'Welcome!' },
  })
  @IsObject()
  @IsOptional()
  data?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Job priority (1 = highest, 10 = lowest)',
    example: 1,
    minimum: 1,
    maximum: 10,
  })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(10)
  priority?: number;

  @ApiPropertyOptional({
    description: 'Delay before processing (milliseconds)',
    example: 5000,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  delay?: number;

  @ApiPropertyOptional({
    description: 'Maximum number of attempts',
    example: 3,
  })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(10)
  attempts?: number;

  @ApiPropertyOptional({
    description: 'Backoff strategy type',
    enum: ['fixed', 'exponential'],
    example: 'exponential',
  })
  @IsEnum(['fixed', 'exponential'])
  @IsOptional()
  backoffType?: 'fixed' | 'exponential';

  @ApiPropertyOptional({
    description: 'Backoff delay in milliseconds',
    example: 1000,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  backoffDelay?: number;
}
