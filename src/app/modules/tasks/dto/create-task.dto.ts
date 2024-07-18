import { Type } from "class-transformer";
import { IsOptional, IsString, ValidateNested } from "class-validator";

export class CreateTaskDto {
    @IsString()
    name: string;
    @IsOptional()
    @IsString()
    id?: string;


    @ValidateNested({ each: true })
    @Type(() => ChildDto)
    summaryTask: ChildDto[];
}

class ChildDto {
    @IsString()
    name: string;
    @IsOptional()
    @IsString()
    id?: string;



    @ValidateNested({ each: true })
    @Type(() => ChildDto)
    summaryTask: ChildDto[];
}
