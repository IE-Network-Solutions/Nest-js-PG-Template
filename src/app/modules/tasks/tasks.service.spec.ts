import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
//import { TaskRepository } from './task.repository'; // replace with your actual repository path

describe('TasksService', () => {
  let service: TasksService;
  let repository: Task;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useClass: Task, // or use a mock class
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    repository = module.get<Task>(getRepositoryToken(Task));
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
