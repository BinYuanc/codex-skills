import test from 'node:test';
import assert from 'node:assert/strict';
import { createMockAdapter } from '../assets/mock-adapter.js';

function setup(t, options = {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const adapter = createMockAdapter({ latency: 10, ...options });
  t.after(() => adapter.dispose());
  const task = adapter.createTask({ title: '演示验收' });
  const events = [];
  adapter.subscribe(task.id, event => events.push(event));
  return { adapter, task, events, tick: () => t.mock.timers.tick(10) };
}

test('success supplies marked messages and an artifact without fabricated citations', t => {
  let time = 100;
  const { adapter, task, events, tick } = setup(t, { now: () => time });
  const run = adapter.sendMessage(task.id, { text: '整理会议' });
  assert.equal(adapter.getExecution(task.id, run.executionId).status, 'running');
  time = 110;
  tick();
  const result = adapter.getTask(task.id);
  assert.equal(result.messages.length, 2);
  assert.equal(result.messages[0].parts[0].text, '整理会议');
  assert.equal(result.artifacts.length, 1);
  assert.deepEqual(result.artifacts[0].citations, []);
  assert.match(result.artifacts[0].content, /演示/);
  assert.ok(events.every(event => event.demo && event.taskId === task.id && event.executionId === run.executionId));
  assert.equal(adapter.getExecution(task.id, run.executionId).endedAt, 110);
  assert.equal(events.at(-1).payload.status, 'succeeded');
});

test('cancellation has distinct request and confirmation, suppressing scheduled success', t => {
  const { adapter, task, events, tick } = setup(t);
  const run = adapter.sendMessage(task.id, { text: '保留输入' });
  adapter.cancelRun(task.id, run.executionId);
  assert.equal(adapter.getExecution(task.id, run.executionId).status, 'cancel_requested');
  assert.ok(!events.some(event => event.payload.status === 'cancelled'));
  tick();
  assert.equal(adapter.getExecution(task.id, run.executionId).status, 'cancelled');
  assert.ok(!events.some(event => event.payload.status === 'succeeded'));
  assert.equal(events.filter(event => event.type === 'done').length, 1);
  assert.equal(adapter.getTask(task.id).messages[0].parts[0].text, '保留输入');
  assert.equal(adapter.getTask(task.id).artifacts.length, 0);
});

test('repeated and late cancellation do not duplicate or rewrite terminal events', t => {
  const { adapter, task, events, tick } = setup(t);
  const run = adapter.sendMessage(task.id, { text: '取消' });
  adapter.cancelRun(task.id, run.executionId);
  adapter.cancelRun(task.id, run.executionId);
  tick();
  assert.equal(events.filter(event => event.payload.status === 'cancel_requested').length, 1);
  const before = events.length;
  assert.deepEqual(adapter.cancelRun(task.id, run.executionId), { ack: false, status: 'cancelled' });
  tick();
  assert.equal(events.length, before);
});

test('failure preserves input and retry keeps the task with a new execution', t => {
  const { adapter, task, tick } = setup(t);
  const first = adapter.sendMessage(task.id, { text: '同一任务', scenario: 'failure' });
  tick();
  assert.equal(adapter.getExecution(task.id, first.executionId).status, 'failed');
  assert.equal(adapter.getTask(task.id).messages[0].parts[0].text, '同一任务');
  const second = adapter.sendMessage(task.id, { text: '同一任务' });
  assert.equal(second.taskId, first.taskId);
  assert.notEqual(second.executionId, first.executionId);
  tick();
  assert.equal(adapter.getExecution(task.id, second.executionId).status, 'succeeded');
  assert.equal(adapter.getExecution(task.id, first.executionId).status, 'failed');
});

test('execution subscription replays current synchronous events and excludes earlier runs', t => {
  const { adapter, task, tick } = setup(t);
  const old = adapter.sendMessage(task.id, { text: '旧执行' });
  tick();
  const current = adapter.sendMessage(task.id, { text: '新执行' });
  const observed = [];
  adapter.subscribe(task.id, event => observed.push(event), { executionId: current.executionId });
  assert.ok(observed.some(event => event.payload.status === 'accepted'));
  assert.ok(observed.every(event => event.executionId === current.executionId));
  assert.ok(!observed.some(event => event.executionId === old.executionId));
  tick();
  assert.equal(observed.at(-1).payload.status, 'succeeded');
});

test('task subscription intentionally includes history; cursor and unsubscribe prevent repeats', t => {
  const { adapter, task, tick } = setup(t);
  const first = adapter.sendMessage(task.id, { text: '一' });
  tick();
  const second = adapter.sendMessage(task.id, { text: '二' });
  const history = [];
  const stop = adapter.subscribe(task.id, event => history.push(event));
  assert.deepEqual(new Set(history.map(event => event.executionId)), new Set([first.executionId, second.executionId]));
  const cursor = history.at(-1).seq;
  const resumed = [];
  adapter.subscribe(task.id, event => resumed.push(event), { executionId: second.executionId, afterSeq: cursor });
  assert.equal(resumed.length, 0);
  stop();
  const count = history.length;
  tick();
  assert.equal(history.length, count);
  assert.ok(resumed.length > 0 && resumed.every(event => event.seq > cursor));
  assert.deepEqual(resumed.map(event => event.seq), [...new Set(resumed.map(event => event.seq))].sort((a, b) => a - b));
});

test('approval waits for a decision and only approval resumes success', t => {
  const { adapter, task, events, tick } = setup(t);
  const run = adapter.sendMessage(task.id, { text: '预览', scenario: 'approval' });
  tick();
  assert.equal(adapter.getExecution(task.id, run.executionId).status, 'waiting_user');
  assert.ok(events.some(event => event.type === 'approval' && event.payload.status === 'pending'));
  assert.equal(adapter.getTask(task.id).artifacts.length, 0);
  adapter.decideApproval(task.id, run.executionId, 'approve');
  tick();
  assert.equal(adapter.getExecution(task.id, run.executionId).status, 'succeeded');
  assert.throws(() => adapter.decideApproval(task.id, run.executionId, 'approve'), { code: 'NOT_WAITING_APPROVAL' });
});

test('reject and skip finish without external effects or generated artifacts', t => {
  const { adapter, task, tick } = setup(t);
  for (const decision of ['reject', 'skip']) {
    const run = adapter.sendMessage(task.id, { text: decision, scenario: 'approval' });
    adapter.decideApproval(task.id, run.executionId, decision);
    tick();
    assert.equal(adapter.getExecution(task.id, run.executionId).status, 'cancelled');
  }
  assert.equal(adapter.getTask(task.id).artifacts.length, 0);
});

test('drafts, context and returned snapshots are isolated across tasks', t => {
  const { adapter, task, tick } = setup(t);
  const knowledge = ['document-a'];
  const other = adapter.createTask({ title: '另一个任务', knowledgeIds: knowledge });
  knowledge.push('document-b');
  adapter.updateDraft(task.id, { text: '只属于任务一', attachments: ['file-a'] });
  const detached = adapter.getTask(task.id);
  detached.drafts.text = '不应写回';
  assert.equal(adapter.getTask(task.id).drafts.text, '只属于任务一');
  assert.deepEqual(adapter.getTask(other.id).drafts, {});
  assert.deepEqual(adapter.getTask(other.id).knowledgeIds, ['document-a']);
  const one = adapter.sendMessage(task.id, { text: '一' });
  const two = adapter.sendMessage(other.id, { text: '二' });
  assert.throws(() => adapter.cancelRun(other.id, one.executionId), { code: 'UNKNOWN_EXECUTION' });
  adapter.cancelRun(task.id, one.executionId);
  tick();
  assert.equal(adapter.getExecution(task.id, one.executionId).status, 'cancelled');
  assert.equal(adapter.getExecution(other.id, two.executionId).status, 'succeeded');
});

test('cancellation from a synchronous accepted event cannot be overwritten by running', t => {
  const { adapter, task, events, tick } = setup(t);
  adapter.subscribe(task.id, event => {
    if (event.type === 'status' && event.payload.status === 'accepted') adapter.cancelRun(task.id, event.executionId);
  });
  const run = adapter.sendMessage(task.id, { text: '同步取消' });
  assert.equal(adapter.getExecution(task.id, run.executionId).status, 'cancel_requested');
  tick();
  assert.equal(adapter.getExecution(task.id, run.executionId).status, 'cancelled');
  assert.ok(!events.some(event => event.payload.status === 'running' || event.payload.status === 'succeeded'));
});

test('active execution rejects duplicate submissions and invalid subscriptions', t => {
  const { adapter, task } = setup(t);
  adapter.sendMessage(task.id, { text: '运行中' });
  assert.throws(() => adapter.sendMessage(task.id, { text: '重复' }), { code: 'TASK_BUSY' });
  assert.throws(() => adapter.subscribe(task.id, () => {}, { afterSeq: -1 }), { code: 'INVALID_SUBSCRIPTION' });
});

test('dispose removes pending work and does not create a late success', t => {
  const { adapter, task, events, tick } = setup(t);
  adapter.sendMessage(task.id, { text: '释放' });
  const count = events.length;
  adapter.dispose();
  adapter.dispose();
  tick();
  assert.equal(events.length, count);
  assert.throws(() => adapter.getTask(task.id), { code: 'DISPOSED' });
});

test('mock refuses fake live mode and provides an explicitly marked demo agent', () => {
  assert.throws(() => createMockAdapter({ demo: false }), { code: 'MOCK_ONLY' });
  const adapter = createMockAdapter();
  assert.ok(adapter.listAgents().length > 0);
  assert.ok(adapter.listAgents().every(agent => agent.demo));
  adapter.dispose();
});
