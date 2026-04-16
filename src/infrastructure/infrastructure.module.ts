import { Module } from '@nestjs/common';
import { ElasticsearchService } from './elasticsearch.service';
import { RedisService } from './redis.service';
import { EventsGateway } from './events.gateway';

@Module({
  providers: [RedisService, ElasticsearchService, EventsGateway],
  exports: [RedisService, ElasticsearchService, EventsGateway],
})
export class InfrastructureModule {}
