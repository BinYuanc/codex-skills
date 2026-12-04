/**
 * 有限、可运行的演示 adapter。没有模型、网络、上传或外部写入能力。
 * 既有项目优先映射自身协议；本文件是新原型的参考，不是强制数据结构。
 * 示例能力：成功 / 失败 / 等待决定 / 请求与确认取消 / 同任务重试。
 * 不模拟 token 级流式、断线重连或真实权限，接入阶段另按服务协议实现。
 *
 * const adapter = createMockAdapter();
 * const task = adapter.createTask({ title: '演示任务' });
 * const run = adapter.sendMessage(task.id, { text: '整理材料' });
 * const unsubscribe = adapter.subscribe(task.id, render, {
 *   executionId: run.executionId, afterSeq: 0,
 * }); // 默认回放该执行已有事件，不会丢失同步发出的 accepted/running。
 *
 * subscribe(taskId, handler) 是任务级历史回放 + 后续订阅，包含各次执行。
 * 第三个参数 executionId 才限制到一次执行；afterSeq 排除已处理事件。
 * 事件始终带 taskId、executionId、递增 seq 与 demo 标识；消费端也应按身份匹配。
 * createMockAdapter({ demo: false }) 明确报未配置，不能作为真实 adapter 开关。
 */

/** @typedef {'accepted'|'running'|'waiting_user'|'cancel_requested'|'succeeded'|'failed'|'cancelled'} ExecutionStatus */
/** @typedef {{id:string, taskId:string, status:ExecutionStatus, stage:string, startedAt:number, endedAt?:number, error?:{code:string,message:string,recoverable:boolean}, demo:boolean}} Execution */
/** @typedef {{type:'text',text:string}|{type:'artifact_ref',artifactId:string}} MessagePart */
/** @typedef {{id:string,taskId:string,executionId:string,role:'user'|'assistant',parts:MessagePart[],status:'streaming'|'done'|'failed'|'stopped',demo:boolean}} Message */
/** @typedef {{id:string,taskId:string,executionId:string,kind:'document',title:string,content:string,citations:object[],demo:boolean}} Artifact */
/** @typedef {{id:string,title:string,agentId:string,knowledgeIds:string[],permission:string,drafts:object,messages:Message[],artifacts:Artifact[],activeExecutionId?:string,demo:boolean}} Task */
/** @typedef {{taskId:string,executionId:string,seq:number,at:number,type:'status'|'message'|'artifact'|'approval'|'done'|'error',payload:object,demo:boolean}} AdapterEvent */

export function createMockAdapter(options = {}) {
  const { demo = true, latency = 300, now = () => Date.now() } = options;
  const error = (code, message) => Object.assign(new Error(message), { code });
  if (demo !== true) throw error('MOCK_ONLY', '未配置真实服务；请提供真实 adapter，不要关闭演示标识。');
  if (!Number.isFinite(latency) || latency < 0 || typeof now !== 'function') {
    throw error('INVALID_OPTIONS', 'latency 应为非负有限数，now 应为函数。');
  }

  const tasks = new Map();
  const runs = new Map();
  const events = new Map();
  const listeners = new Map();
  const terminal = new Set(['succeeded', 'failed', 'cancelled']);
  const pending = [];
  let serial = 0;
  let sequence = 0;
  let dispatching = false;
  let disposed = false;
  const id = prefix => `${prefix}-${++serial}`;
  const copy = value => structuredClone(value);

  function requireTask(taskId) {
    if (disposed) throw error('DISPOSED', '演示 adapter 已释放。');
    const task = tasks.get(taskId);
    if (!task) throw error('UNKNOWN_TASK', `不存在的任务：${taskId}`);
    return task;
  }

  function requireRun(taskId, executionId) {
    requireTask(taskId);
    const run = runs.get(executionId);
    if (!run || run.execution.taskId !== taskId) {
      throw error('UNKNOWN_EXECUTION', '执行不存在，或不属于当前任务。');
    }
    return run;
  }

  function deliver(record, event) {
    if (event.seq <= record.cursor || (record.executionId && event.executionId !== record.executionId)) return;
    record.cursor = event.seq;
    try { record.handler(copy(event)); }
    catch (cause) { console.error('演示 adapter 订阅处理失败：', cause); }
  }

  function emit(taskId, executionId, type, payload) {
    if (disposed) return;
    const event = { taskId, executionId, seq: ++sequence, at: now(), type, payload: copy(payload), demo: true };
    events.get(taskId).push(event);
    pending.push(event);
    if (dispatching) return;
    dispatching = true;
    try {
      while (pending.length && !disposed) {
        const next = pending.shift();
        const set = listeners.get(next.taskId);
        for (const record of [...(set || [])]) {
          if (set.has(record)) deliver(record, next);
        }
      }
    } finally { dispatching = false; }
  }

  function status(run, value, stage) {
    run.execution.status = value;
    run.execution.stage = stage;
    emit(run.execution.taskId, run.execution.id, 'status', run.execution);
  }

  function finish(run, value) {
    const execution = run.execution;
    if (disposed || terminal.has(execution.status)) return;
    if (value === 'cancelled' ? !['cancel_requested', 'waiting_user'].includes(execution.status) : execution.status !== 'running') return;
    clearTimeout(run.timer);
    run.timer = undefined;
    execution.status = value;
    execution.endedAt = now();
    execution.stage = { succeeded: '演示完成', failed: '演示失败', cancelled: '演示已取消' }[value];
    const task = tasks.get(execution.taskId);
    if (task.activeExecutionId === execution.id) delete task.activeExecutionId;
    const message = task.messages.find(item => item.id === run.assistantId);
    if (value === 'succeeded') {
      const artifact = {
        id: id('artifact'), taskId: task.id, executionId: execution.id, kind: 'document',
        title: '演示成果', content: `演示内容：根据输入「${run.text}」生成的示例草稿。未调用模型或企业服务。`,
        citations: [], demo: true,
      };
      task.artifacts.push(artifact);
      message.parts = [{ type: 'text', text: artifact.content }, { type: 'artifact_ref', artifactId: artifact.id }];
      message.status = 'done';
      emit(task.id, execution.id, 'artifact', artifact);
    } else {
      message.status = value === 'failed' ? 'failed' : 'stopped';
      if (value === 'failed') execution.error = { code: 'DEMO_FAILURE', message: '演示失败：可修改条件或在原任务重试。', recoverable: true };
    }
    emit(task.id, execution.id, 'message', message);
    emit(task.id, execution.id, 'status', execution);
    if (execution.error) emit(task.id, execution.id, 'error', execution.error);
    emit(task.id, execution.id, 'done', execution);
  }

  function schedule(run) {
    if (disposed || run.execution.status !== 'running') return;
    run.timer = setTimeout(() => finish(run, run.scenario === 'failure' ? 'failed' : 'succeeded'), latency);
  }

  return {
    listAgents() {
      if (disposed) throw error('DISPOSED', '演示 adapter 已释放。');
      return [{ id: 'demo-agent', name: '演示员工', role: '示例草稿助手', status: 'ready', knowledgeIds: [], tools: ['demo.preview'], demo: true }];
    },

    createTask({ title = '新任务', agentId = 'demo-agent', knowledgeIds = [], permission = 'readonly' } = {}) {
      if (disposed) throw error('DISPOSED', '演示 adapter 已释放。');
      const task = { id: id('task'), title, agentId, knowledgeIds: copy(knowledgeIds), permission, drafts: {}, messages: [], artifacts: [], demo: true };
      tasks.set(task.id, task);
      events.set(task.id, []);
      return copy(task);
    },

    getTask(taskId) { return copy(requireTask(taskId)); },
    getExecution(taskId, executionId) { return copy(requireRun(taskId, executionId).execution); },
    updateDraft(taskId, draft) {
      const task = requireTask(taskId);
      task.drafts = copy(draft);
      return copy(task);
    },

    /** scenario 是显式演示控制：success / failure / approval；不映射真实服务权限。 */
    sendMessage(taskId, { text, scenario = 'success' }) {
      const task = requireTask(taskId);
      if (typeof text !== 'string' || !text.trim()) throw error('EMPTY_MESSAGE', '请输入内容。');
      if (!['success', 'failure', 'approval'].includes(scenario)) throw error('INVALID_SCENARIO', '未知演示场景。');
      if (task.activeExecutionId) throw error('TASK_BUSY', '当前任务仍在执行或等待决定。');
      const execution = { id: id('exec'), taskId, status: 'accepted', stage: '演示已接受', startedAt: now(), demo: true };
      const user = { id: id('message'), taskId, executionId: execution.id, role: 'user', parts: [{ type: 'text', text }], status: 'done', demo: true };
      const assistant = { id: id('message'), taskId, executionId: execution.id, role: 'assistant', parts: [{ type: 'text', text: '演示内容：已接收任务。' }], status: 'streaming', demo: true };
      const run = { execution, text, scenario, assistantId: assistant.id, timer: undefined, approvalId: undefined };
      runs.set(execution.id, run);
      task.activeExecutionId = execution.id;
      task.messages.push(user, assistant);
      emit(taskId, execution.id, 'status', execution);
      emit(taskId, execution.id, 'message', user);
      emit(taskId, execution.id, 'message', assistant);
      // 订阅者可在同步事件内请求取消；后续不能把它重新写成 running。
      if (execution.status === 'accepted' && !disposed) status(run, 'running', '演示处理中');
      if (execution.status === 'running' && !disposed) {
        if (scenario === 'approval') {
          run.approvalId = id('approval');
          status(run, 'waiting_user', '等待演示决定');
          if (execution.status === 'waiting_user') emit(taskId, execution.id, 'approval', {
            id: run.approvalId, status: 'pending', tool: 'demo.preview', object: '本次演示草稿',
            scope: '仅本次执行', description: '允许生成本地演示预览；不会发送或写入企业系统。',
          });
        } else schedule(run);
      }
      return { taskId, executionId: execution.id };
    },

    /** 默认任务级；给 executionId 时只交付该执行；afterSeq 支持续传去重。 */
    subscribe(taskId, handler, { executionId, afterSeq = 0, replay = true } = {}) {
      requireTask(taskId);
      if (executionId) requireRun(taskId, executionId);
      if (typeof handler !== 'function' || !Number.isSafeInteger(afterSeq) || afterSeq < 0) throw error('INVALID_SUBSCRIPTION', '订阅回调或游标无效。');
      const record = { handler, executionId, cursor: afterSeq };
      if (replay) {
        // 回放期间若回调触发新事件，先顺序读完历史再进入实时订阅，避免越序或重复。
        const history = events.get(taskId);
        for (let index = 0; index < history.length && !disposed; index++) deliver(record, history[index]);
      }
      if (disposed) return () => {};
      const set = listeners.get(taskId) || new Set();
      set.add(record);
      listeners.set(taskId, set);
      return () => { set.delete(record); if (!set.size) listeners.delete(taskId); };
    },

    cancelRun(taskId, executionId) {
      const run = requireRun(taskId, executionId);
      if (terminal.has(run.execution.status)) return { ack: false, status: run.execution.status };
      if (run.execution.status === 'cancel_requested') return { ack: true, status: 'cancel_requested' };
      clearTimeout(run.timer);
      status(run, 'cancel_requested', '演示取消已请求');
      if (!disposed) run.timer = setTimeout(() => finish(run, 'cancelled'), latency);
      return { ack: true, status: 'cancel_requested' };
    },

    decideApproval(taskId, executionId, decision) {
      const run = requireRun(taskId, executionId);
      if (run.execution.status !== 'waiting_user') throw error('NOT_WAITING_APPROVAL', '当前执行不在等待决定。');
      if (!['approve', 'reject', 'skip'].includes(decision)) throw error('INVALID_DECISION', '应选择 approve、reject 或 skip。');
      emit(taskId, executionId, 'approval', { id: run.approvalId, status: decision, decision });
      if (run.execution.status !== 'waiting_user' || disposed) return;
      if (decision === 'approve') { status(run, 'running', '已允许演示预览'); schedule(run); }
      else finish(run, 'cancelled');
    },

    /** 仅释放本地演示资源；真实服务的取消与生命周期以服务协议为准。 */
    dispose() {
      disposed = true;
      for (const run of runs.values()) clearTimeout(run.timer);
      listeners.clear();
      pending.length = 0;
    },
  };
}
