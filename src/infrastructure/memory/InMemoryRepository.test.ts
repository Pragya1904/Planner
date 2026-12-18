import { describeRepository, type Note } from '../../../tests/contract/repositoryContract';
import { InMemoryRepository } from './InMemoryRepository';

describeRepository('in-memory', () => new InMemoryRepository<Note>());
