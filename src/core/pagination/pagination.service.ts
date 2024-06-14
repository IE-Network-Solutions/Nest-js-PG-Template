import { Injectable } from '@nestjs/common';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { paginate, Pagination, IPaginationOptions } from 'nestjs-typeorm-paginate';

@Injectable()
export class PaginationService {
    // Overload signatures
    async paginate<Entity>(
        repository: Repository<Entity>,
        alias: string,
        options: IPaginationOptions,
        orderBy?: string,
        orderDirection?: 'ASC' | 'DESC'
    ): Promise<Pagination<Entity>>;

    async paginate<Entity>(
        qb: SelectQueryBuilder<Entity>,
        options: IPaginationOptions
    ): Promise<Pagination<Entity>>;

    // Single implementation
    async paginate<Entity>(
        repositoryOrQueryBuilder: Repository<Entity> | SelectQueryBuilder<Entity>,
        aliasOrOptions: string | IPaginationOptions,
        options?: IPaginationOptions,
        orderBy: string = 'id',
        orderDirection: 'ASC' | 'DESC' = 'DESC'
    ): Promise<Pagination<Entity>> {
        if (repositoryOrQueryBuilder instanceof Repository) {
            const alias = aliasOrOptions as string;
            const opts = options as IPaginationOptions;
            const qb: SelectQueryBuilder<Entity> = repositoryOrQueryBuilder.createQueryBuilder(alias);
            qb.orderBy(`${alias}.${orderBy}`, orderDirection);
            return paginate<Entity>(qb, opts);
        } else {
            const qb = repositoryOrQueryBuilder as SelectQueryBuilder<Entity>;
            const opts = aliasOrOptions as IPaginationOptions;
            return paginate<Entity>(qb, opts);
        }
    }
}
