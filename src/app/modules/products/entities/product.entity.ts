import { BaseModel } from '@root/src/database/base.entity';
import { Column, Entity } from 'typeorm';

@Entity()
export class Product extends BaseModel {
    @Column()
    name: string;

    @Column()
    description: string;

    @Column()
    pictureUrl: string;

    @Column()
    category: string;

    @Column('decimal', { scale: 2 })
    price: number;
}
