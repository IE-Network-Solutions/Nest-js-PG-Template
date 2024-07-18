import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { Repository, TreeRepository } from 'typeorm';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private taskRepo: TreeRepository<Task>,

  ) { }
  async create(createTaskDto: CreateTaskDto, parentTask?: Task, depth = 0) {


    const newTask = new Task();
    newTask.name = createTaskDto.name;
    newTask.depth = depth
    if (parentTask) {
      newTask.parent = parentTask;
    }
    await this.taskRepo.save(newTask);

    if (createTaskDto.summaryTask && createTaskDto.summaryTask.length > 0) {
      for (const taskData of createTaskDto.summaryTask) {
        await this.create(taskData, newTask, depth + 1);
      }
    }
  }

  findAll() {
    return this.taskRepo.findTrees();
  }

  async findOne(id: string) {
    const task = await this.taskRepo.findOne({ where: { id: id } })

    if (!task) {

      throw new NotFoundException(`Task with ID ${id} not found`);

    }
    return this.taskRepo.findDescendantsTree(task, { depth: 1 });
    //  return this.taskRepo.findAncestorsTree(task);
  }

  async update(updateTaskDto: UpdateTaskDto, parentCategory?: Task, depth = 0) {
    const existingCategory = await this.taskRepo.findOne({ where: { id: updateTaskDto.id } });
    if (!existingCategory) {
      throw new NotFoundException(`task with ID ${updateTaskDto.id} not found`);
    }

    existingCategory.name = updateTaskDto.name;
    existingCategory.parent = parentCategory || null;
    existingCategory.depth = depth;
    await this.taskRepo.save(existingCategory);

    // Update children
    if (updateTaskDto.summaryTask && updateTaskDto.summaryTask.length > 0) {
      for (const taskData of updateTaskDto.summaryTask) {
        await this.update(taskData, existingCategory, depth + 1);
      }
    }
  }

  async remove(id: string) {
    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException(`task with ID ${id} not found`);
    }
    return await this.taskRepo.softDelete(task.id);

  }

  async saveTaskTrees(dataArray: any[]): Promise<void> {
    for (const data of dataArray) {
      await this.create(data);
    }
  }


}
