import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class TaskBreakdownDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  @Matches(/\S/)
  goal!: string;
}
