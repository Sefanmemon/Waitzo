import { TestBed } from '@angular/core/testing';

import { QueueStoreService } from './queue-store.service';

describe('QueueStoreService', () => {
  let store: QueueStoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(QueueStoreService);
  });

  it('should add generated walk-in token and advance current service', () => {
    const token = store.createWalkInToken('General consultation', 'Meera K.');
    expect(token).toBe('A-028');
    expect(store.waitingCount).toBe(13);
    expect(store.totalTokensToday).toBe(129);
    expect(store.queueRows.some((r) => r.token === 'A-028' && r.customer === 'Meera K.')).toBe(true);

    const feedback = store.completeCurrentService();
    expect(feedback).toBe('A-023 completed. Now serving A-024.');
    expect(store.currentToken).toBe('A-024');
    expect(store.completedCount).toBe(49);
    expect(store.counterHealthRows[0].token).toBe('A-024');
  });
});
