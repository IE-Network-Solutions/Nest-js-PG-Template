import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

@Injectable()
export class ElasticsearchService {
  private readonly client: Client;

  constructor(private readonly configService: ConfigService) {
    const username = this.configService.get<string>('elasticsearch.username');
    const password = this.configService.get<string>('elasticsearch.password');

    this.client = new Client({
      node: this.configService.get<string>('elasticsearch.node'),
      auth: username && password ? { username, password } : undefined,
    });
  }

  getClient(): Client {
    return this.client;
  }
}
