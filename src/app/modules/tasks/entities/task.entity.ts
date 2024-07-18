import { BaseModel } from "@root/src/database/base.model";
import { Column, Entity, Tree, TreeChildren, TreeParent } from "typeorm";

@Entity()
@Tree('closure-table')
export class Task extends BaseModel {


    @Column()
    name: string;

    @TreeChildren()
    summaryTask: Task[];

    @TreeParent()
    parent: Task;

    @Column()
    depth: number;

}
