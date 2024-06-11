import { Injectable } from '@nestjs/common';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { paginate, Pagination, IPaginationOptions } from 'nestjs-typeorm-paginate';

@Injectable()
export class PaginationService {
    async paginate<Entity>(
        repository: Repository<Entity>,
        alias: string,
        options: IPaginationOptions,
        orderBy: string = 'id',
        orderDirection: 'ASC' | 'DESC' = 'DESC'
    ): Promise<Pagination<Entity>> {
        const qb: SelectQueryBuilder<Entity> = repository.createQueryBuilder(alias);
        qb.orderBy(`${alias}.${orderBy}`, orderDirection);
        return paginate<Entity>(qb, options);
    }
}
