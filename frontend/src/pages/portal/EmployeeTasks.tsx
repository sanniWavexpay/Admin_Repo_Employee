import React, { useState, useMemo } from 'react';
import { useAppSelector } from '../../store';
import {
  useGetTasksQuery,
  useGetTeamsQuery,
  useUpdateTaskStatusMutation,
  useCreateTaskMutation,
  useAddTaskUpdateMutation,
  useDeleteTaskMutation,
} from '../../store/api/apiSlice';
import { validateRequiredText, formatDateDDMMYY } from '../../utils/validators';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import EmployeeSearchSelect from '../../components/EmployeeSearchSelect';

interface TaskUpdateEntry {
  _id?: string;
  authorName: string;
  authorCode?: string;
  authorRole?: string;
  message: string;
  statusSnapshot?: string;
  createdAt?: string;
}

interface TaskItem {
  id: string;
  title: string;
  project: string;
  department: string;
  priority: 'Urgent' | 'High' | 'Medium' | 'Normal' | 'Low';
  deadline: string;
  status: 'In Progress' | 'Under Review' | 'Completed' | 'Overdue';
  notes: string;
  employeeCode: string;
  assignedTo: string;
  teamId?: string | null;
  teamName?: string;
  isTeamTask?: boolean;
  parentTaskId?: string | null;
  assignedByName?: string;
  assignedByRole?: string;
  isHandoverTask?: boolean;
  handoverFromName?: string;
  handoverFromCode?: string;
  handoverPeriod?: string;
  updates: TaskUpdateEntry[];
}

const EmployeeTasks: React.FC = () => {
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);

  const { data: tasksData, isLoading: isLoadingTasks, refetch: refetchTasks } = useGetTasksQuery();
  const { data: teamsData } = useGetTeamsQuery();
  const [updateTaskStatusApi, { isLoading: isUpdatingStatus }] = useUpdateTaskStatusMutation();
  const [createTaskApi, { isLoading: isCreatingTask }] = useCreateTaskMutation();
  const [addTaskUpdateApi, { isLoading: isPostingUpdate }] = useAddTaskUpdateMutation();
  const [deleteTaskApi] = useDeleteTaskMutation();

  const [viewMode, setViewMode] = useState<'my_tasks' | 'team_lead'>('my_tasks');
  const [filter, setFilter] = useState<'ALL' | 'In Progress' | 'Under Review' | 'Completed'>('ALL');

  // Team Leader Sub-Task Delegation Modal
  const [delegateParent, setDelegateParent] = useState<TaskItem | null>(null);
  const [delegateForm, setDelegateForm] = useState({
    title: '',
    employeeCode: '',
    priority: 'Medium',
    deadline: '',
    notes: '',
  });
  const [delegateErrors, setDelegateErrors] = useState<Record<string, string>>({});

  // Unified Safe Progress & Status Update Modal (prevents accidental 1-click status changes)
  const [activeTaskModal, setActiveTaskModal] = useState<TaskItem | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<TaskItem['status']>('In Progress');
  const [progressNote, setProgressNote] = useState('');

  const allTeams: any[] = useMemo(() => teamsData?.data || [], [teamsData]);

  const ledTeams = useMemo(
    () => allTeams.filter((t) => t.teamLead?.employeeCode === currentUser?.employeeCode),
    [allTeams, currentUser]
  );

  const memberTeams = useMemo(
    () =>
      allTeams.filter((t) =>
        (t.members || []).some((m: any) => m.employeeCode === currentUser?.employeeCode)
      ),
    [allTeams, currentUser]
  );

  const isTeamLeader = ledTeams.length > 0;

  const tasksList: TaskItem[] = useMemo(() => {
    const raw = tasksData?.data || [];
    return raw.map((t: any) => ({
      id: t._id || t.id,
      title: t.title,
      project: t.project || 'General Operations',
      department: t.department || 'Engineering',
      priority: (t.priority || 'Normal') as TaskItem['priority'],
      deadline: t.deadline || 'Ongoing',
      status: (t.status === 'Review' ? 'Under Review' : t.status || 'In Progress') as TaskItem['status'],
      notes: t.notes || '',
      employeeCode: t.employeeCode || '',
      assignedTo: t.assignedTo || '',
      teamId: t.teamId || null,
      teamName: t.teamName || '',
      isTeamTask: Boolean(t.isTeamTask),
      parentTaskId: t.parentTaskId || null,
      assignedByName: t.assignedBy?.name || '',
      assignedByRole: t.assignedBy?.role || '',
      isHandoverTask: Boolean(t.isHandoverTask),
      handoverFromName: t.handoverFromName || '',
      handoverFromCode: t.handoverFromCode || '',
      handoverPeriod: t.handoverPeriod
        ? String(t.handoverPeriod)
            .split(' to ')
            .map((p) => formatDateDDMMYY(p))
            .join(' – ')
        : '',
      updates: Array.isArray(t.updates) ? t.updates : [],
    }));
  }, [tasksData]);

  const liveActiveTask = useMemo(() => {
    if (!activeTaskModal) return null;
    return tasksList.find((t) => t.id === activeTaskModal.id) || activeTaskModal;
  }, [tasksList, activeTaskModal]);

  const myAssignedTasks = useMemo(
    () => tasksList.filter((t) => (t.employeeCode === currentUser?.employeeCode && !t.isTeamTask) || t.isHandoverTask),
    [tasksList, currentUser]
  );

  const masterTeamTasks = useMemo(() => {
    const ledTeamIds = new Set(ledTeams.map((tm) => tm._id));
    return tasksList.filter((t) => !t.parentTaskId && t.teamId && ledTeamIds.has(t.teamId));
  }, [tasksList, ledTeams]);

  const subTasksByParent = useMemo(() => {
    const map: Record<string, TaskItem[]> = {};
    for (const t of tasksList) {
      if (t.parentTaskId) {
        if (!map[t.parentTaskId]) map[t.parentTaskId] = [];
        map[t.parentTaskId].push(t);
      }
    }
    return map;
  }, [tasksList]);

  const filteredMyTasks = useMemo(() => {
    const base = isTeamLeader
      ? tasksList.filter((t) => t.employeeCode === currentUser?.employeeCode)
      : myAssignedTasks;
    return base.filter((t) => filter === 'ALL' || t.status === filter);
  }, [tasksList, myAssignedTasks, isTeamLeader, currentUser, filter]);

  const openProgressModal = (task: TaskItem) => {
    setActiveTaskModal(task);
    setSelectedStatus(task.status);
    setProgressNote('');
  };

  const handleApplyStatusOnly = async () => {
    if (!liveActiveTask || selectedStatus === liveActiveTask.status) return;
    try {
      await updateTaskStatusApi({
        id: liveActiveTask.id,
        status: selectedStatus,
        updateMessage: `Status changed to "${selectedStatus}"`,
      }).unwrap();
      await refetchTasks();
      showToast(`Status updated to "${selectedStatus}"!`, 'success', 'Status Updated');
    } catch (err: any) {
      showToast(err?.data?.message || 'Unable to update status.', 'error', 'Update Failed');
    }
  };

  const handleSendChatComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveActiveTask) return;
    const noteText = progressNote.trim();
    if (!noteText) return;

    try {
      await addTaskUpdateApi({
        id: liveActiveTask.id,
        message: noteText,
      }).unwrap();
      setProgressNote('');
      await refetchTasks();
    } catch (err: any) {
      showToast(err?.data?.message || 'Unable to send comment.', 'error', 'Send Failed');
    }
  };

  const handleDelegateSubTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!delegateParent) return;

    const errors: Record<string, string> = {};
    const titleErr = validateRequiredText(delegateForm.title, 'Sub-task Title', 3, 140);
    if (!titleErr.isValid) errors.title = titleErr.message;
    if (!delegateForm.employeeCode) errors.employeeCode = 'Please select a team member.';

    if (Object.keys(errors).length > 0) {
      setDelegateErrors(errors);
      return;
    }
    setDelegateErrors({});

    try {
      const res = await createTaskApi({
        title: delegateForm.title.trim(),
        employeeCode: delegateForm.employeeCode,
        priority: delegateForm.priority,
        deadline: delegateForm.deadline || delegateParent.deadline,
        notes: delegateForm.notes.trim(),
        parentTaskId: delegateParent.id,
        project: delegateParent.teamName || delegateParent.project,
        department: delegateParent.department,
      }).unwrap();

      await refetchTasks();
      setDelegateParent(null);
      setDelegateForm({ title: '', employeeCode: '', priority: 'Medium', deadline: '', notes: '' });
      showToast(res?.message || 'Sub-task delegated to team member!', 'success', 'Delegated');
    } catch (err: any) {
      showToast(err?.data?.message || 'Could not delegate sub-task.', 'error');
    }
  };

  const handleDeleteSubTask = async (id: string) => {
    if (!window.confirm('Remove this delegated sub-task?')) return;
    try {
      await deleteTaskApi(id).unwrap();
      await refetchTasks();
      showToast('Sub-task removed.', 'info');
    } catch (err: any) {
      showToast(err?.data?.message || 'Could not delete sub-task.', 'error');
    }
  };

  const delegateTeamObj = useMemo(() => {
    if (!delegateParent?.teamId) return null;
    return ledTeams.find((tm) => tm._id === delegateParent.teamId) || null;
  }, [delegateParent, ledTeams]);

  const delegateCandidates = useMemo(() => {
    if (!delegateTeamObj) return [];
    return [delegateTeamObj.teamLead, ...(delegateTeamObj.members || [])].filter(Boolean);
  }, [delegateTeamObj]);

  const statusBadgeClass = (st: TaskItem['status']) =>
    st === 'Completed'
      ? 'bg-success-subtle text-success'
      : st === 'Under Review'
      ? 'bg-warning-subtle text-warning'
      : st === 'Overdue'
      ? 'bg-danger-subtle text-danger'
      : 'bg-primary-subtle text-primary';

  return (
    <div className="container-fluid py-3 px-3 px-md-4">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', width: 44, height: 44 }}
          >
            <i className="bi bi-kanban-fill fs-4"></i>
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h4 className="fw-bold mb-0 text-body">My Assigned Tasks &amp; Team Work</h4>
              {isTeamLeader && (
                <span className="badge rounded-pill bg-warning text-dark px-2.5 py-1 fw-bold">
                  <i className="bi bi-star-fill me-1"></i>Team Leader
                </span>
              )}
            </div>
            <p className="text-secondary small mb-0">
              {isTeamLeader
                ? `Leading ${ledTeams.map((t) => t.name).join(', ')} • Delegate sub-tasks & report progress to Admin`
                : memberTeams.length > 0
                ? `Team Member (${memberTeams.map((t) => t.name).join(', ')}) • Update progress to your Team Leader`
                : 'View tasks assigned by your Team Leader or Admin and submit progress updates'}
            </p>
          </div>
        </div>

        {isTeamLeader && (
          <div className="btn-group bg-body-tertiary p-1 rounded-3 border">
            <button
              type="button"
              className={`btn btn-sm rounded-2 px-3 fw-semibold ${
                viewMode === 'my_tasks' ? 'btn-primary shadow-sm' : 'btn-link text-body text-decoration-none'
              }`}
              onClick={() => setViewMode('my_tasks')}
            >
              My Tasks
            </button>
            <button
              type="button"
              className={`btn btn-sm rounded-2 px-3 fw-semibold ${
                viewMode === 'team_lead' ? 'btn-warning text-dark shadow-sm' : 'btn-link text-body text-decoration-none'
              }`}
              onClick={() => setViewMode('team_lead')}
            >
              <i className="bi bi-diagram-3 me-1"></i>Team Delegation ({masterTeamTasks.length})
            </button>
          </div>
        )}
      </div>

      {/* TEAM LEADER DELEGATION VIEW */}
      {isTeamLeader && viewMode === 'team_lead' ? (
        <div className="d-flex flex-column gap-3">
          {ledTeams.map((tm) => (
            <div key={tm._id} className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-3">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="badge bg-warning-subtle text-warning">Team Lead View</span>
                  <strong className="text-body">{tm.name}</strong>
                  <span className="text-secondary small">({tm.department})</span>
                </div>
                <div className="d-flex flex-wrap gap-1.5">
                  {(tm.members || []).map((m: any) => (
                    <span key={m.employeeCode} className="badge rounded-pill bg-body-tertiary text-body border px-2.5 py-1">
                      <i className="bi bi-person me-1 text-primary"></i>
                      {m.name} ({m.employeeCode})
                    </span>
                  ))}
                  {(tm.members || []).length === 0 && (
                    <span className="text-secondary small">No members added to this team yet.</span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {masterTeamTasks.length === 0 ? (
            <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-5 text-center text-secondary">
              <i className="bi bi-inbox fs-1 d-block mb-2 text-muted"></i>
              No master tasks assigned to your team by Admin yet.
            </div>
          ) : (
            masterTeamTasks.map((master) => {
              const subs = subTasksByParent[master.id] || [];
              return (
                <div key={master.id} className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4">
                  <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 pb-3 border-bottom">
                    <div>
                      <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                        <span className="badge bg-info-subtle text-info">{master.teamName}</span>
                        <span
                          className={`badge rounded-pill ${
                            master.priority === 'High' || master.priority === 'Urgent'
                              ? 'bg-danger-subtle text-danger'
                              : 'bg-warning-subtle text-warning'
                          }`}
                        >
                          {master.priority}
                        </span>
                        <span className={`badge rounded-pill ${statusBadgeClass(master.status)}`}>{master.status}</span>
                      </div>
                      <h5 className="fw-bold text-body mb-1">{master.title}</h5>
                      <small className="text-secondary">
                        Assigned by {master.assignedByName || 'Admin'} &bull; Due: <strong>{formatDateDDMMYY(master.deadline)}</strong>
                      </small>
                    </div>

                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-info rounded-pill px-3 fw-semibold"
                        onClick={() => openProgressModal(master)}
                      >
                        <i className="bi bi-chat-dots-fill me-1"></i>Comments &amp; Status ({master.updates.length})
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary rounded-pill px-3 fw-bold"
                        onClick={() => {
                          setDelegateParent(master);
                          setDelegateErrors({});
                          setDelegateForm({
                            title: '',
                            employeeCode: '',
                            priority: master.priority,
                            deadline: master.deadline,
                            notes: '',
                          });
                        }}
                      >
                        <i className="bi bi-plus-lg me-1"></i>Delegate Sub-Task
                      </button>
                    </div>
                  </div>

                  {/* Delegated Sub-Tasks List */}
                  <div className="pt-3">
                    <div className="small fw-bold text-secondary mb-2">
                      Delegated Member Sub-Tasks ({subs.length})
                    </div>
                    {subs.length === 0 ? (
                      <div className="text-secondary small fst-italic">
                        No sub-tasks delegated yet. Click <strong>Delegate Sub-Task</strong> to assign work to a team member.
                      </div>
                    ) : (
                      <div className="row g-2.5">
                        {subs.map((sub) => (
                          <div key={sub.id} className="col-12 col-md-6">
                            <div className="p-3 rounded-3 bg-body-tertiary border d-flex flex-column justify-content-between h-100">
                              <div>
                                <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                                  <span className="fw-bold small text-body">{sub.title}</span>
                                  <span
                                    className={`badge rounded-pill ${statusBadgeClass(sub.status)}`}
                                    style={{ fontSize: '10.5px' }}
                                  >
                                    {sub.status}
                                  </span>
                                </div>
                                <div className="text-secondary" style={{ fontSize: '11.5px' }}>
                                  Assigned to: <strong>{sub.assignedTo}</strong> ({sub.employeeCode}) &bull; Due: {sub.deadline}
                                </div>
                                {sub.updates.length > 0 && (
                                  <div
                                    className="mt-2 px-2.5 py-1.5 rounded-2 bg-body border small text-truncate"
                                    style={{ fontSize: '11.5px' }}
                                    title={sub.updates[sub.updates.length - 1].message}
                                  >
                                    <i className="bi bi-chat-left-quote text-info me-1.5"></i>
                                    <strong>{sub.updates[sub.updates.length - 1].authorName}:</strong>{' '}
                                    {sub.updates[sub.updates.length - 1].message}
                                  </div>
                                )}
                              </div>
                              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-info rounded-pill px-2.5 py-0.5 fw-semibold"
                                  style={{ fontSize: '11.5px' }}
                                  onClick={() => openProgressModal(sub)}
                                >
                                  <i className="bi bi-chat-dots-fill me-1"></i>Comments ({sub.updates.length})
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger rounded-circle d-inline-flex align-items-center justify-content-center"
                                  style={{ width: 28, height: 28 }}
                                  onClick={() => handleDeleteSubTask(sub.id)}
                                  title="Delete Sub-Task"
                                >
                                  <i className="bi bi-trash" style={{ fontSize: '12px' }}></i>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* MY ASSIGNED TASKS VIEW */
        <>
          <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-3 mb-4">
            <div className="d-flex flex-wrap gap-2">
              {(['ALL', 'In Progress', 'Under Review', 'Completed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`btn btn-sm rounded-pill px-4 fw-semibold ${
                    filter === status ? 'btn-primary shadow-sm' : 'btn-outline-secondary border-0 bg-body-tertiary'
                  }`}
                  onClick={() => setFilter(status)}
                >
                  {status === 'ALL' ? 'All Tasks' : status}
                </button>
              ))}
            </div>
          </div>

          <div className="row g-3">
            {isLoadingTasks ? (
              <div className="col-12">
                <SectionLoader message="Loading your tasks..." minHeight="220px" />
              </div>
            ) : filteredMyTasks.length === 0 ? (
              <div className="col-12">
                <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-5 text-center text-secondary">
                  <i className="bi bi-check2-circle fs-1 d-block mb-2 text-muted"></i>
                  No tasks assigned in this view right now.
                </div>
              </div>
            ) : (
              filteredMyTasks.map((task) => (
                <div key={task.id} className="col-12 col-md-6">
                  <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center justify-content-between mb-2">
                        <div className="d-flex align-items-center gap-1.5 flex-wrap">
                          <span className="badge rounded-pill bg-body-secondary text-secondary small">
                            {task.teamName || task.project}
                          </span>
                          {task.assignedByName && (
                            <span className="badge rounded-pill bg-info-subtle text-info" style={{ fontSize: '10.5px' }}>
                              From: {task.assignedByName}
                            </span>
                          )}
                          {task.isHandoverTask && (
                            <span className="badge rounded-pill bg-warning-subtle text-warning border border-warning-subtle" style={{ fontSize: '10.5px' }}>
                              <i className="bi bi-arrow-left-right me-1"></i>
                              Handover: {task.handoverFromName} ({task.handoverPeriod})
                            </span>
                          )}
                        </div>
                        <span
                          className={`badge rounded-pill ${
                            task.priority === 'Urgent' || task.priority === 'High'
                              ? 'bg-danger-subtle text-danger'
                              : task.priority === 'Medium'
                              ? 'bg-warning-subtle text-warning'
                              : 'bg-primary-subtle text-primary'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      <h5 className="fw-bold text-body mb-2">{task.title}</h5>
                      {task.notes && <p className="text-secondary small mb-3">{task.notes}</p>}
                    </div>

                    <div className="pt-3 border-top">
                      {task.updates.length > 0 && (
                        <div
                          className="mb-2.5 px-2.5 py-2 rounded-3 bg-body-tertiary border small text-truncate"
                          style={{ fontSize: '12px' }}
                          title={task.updates[task.updates.length - 1].message}
                        >
                          <i className="bi bi-chat-left-quote text-info me-1.5"></i>
                          <strong>{task.updates[task.updates.length - 1].authorName}:</strong>{' '}
                          {task.updates[task.updates.length - 1].message}
                        </div>
                      )}
                      <div className="d-flex align-items-center justify-content-between mb-2.5">
                        <span className="small text-secondary">
                          <i className="bi bi-clock me-1"></i>Due: <strong>{task.deadline}</strong>
                        </span>
                        <span className={`badge rounded-pill px-3 py-1 ${statusBadgeClass(task.status)}`}>
                          {task.status}
                        </span>
                      </div>

                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-info flex-grow-1 rounded-pill px-3 py-1.5 fw-semibold"
                          onClick={() => openProgressModal(task)}
                        >
                          <i className="bi bi-chat-dots-fill me-1.5"></i>
                          Comments ({task.updates.length})
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary flex-grow-1 rounded-pill px-3 py-1.5 fw-semibold"
                          onClick={() => openProgressModal(task)}
                        >
                          <i className="bi bi-sliders me-1.5"></i>
                          Change Status
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* DELEGATE SUB-TASK MODAL (TEAM LEADER ONLY) */}
      {delegateParent && (
        <div className="modal show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg overflow-hidden">
              <div className="modal-header border-bottom p-4">
                <div>
                  <h5 className="modal-title fw-bold mb-0">Delegate Sub-Task</h5>
                  <small className="text-secondary">Parent: {delegateParent.title}</small>
                </div>
                <button type="button" className="btn-close" onClick={() => setDelegateParent(null)}></button>
              </div>
              <form onSubmit={handleDelegateSubTask} noValidate>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Sub-Task Title *</label>
                    <input
                      type="text"
                      className={`form-control rounded-3 ${delegateErrors.title ? 'is-invalid' : ''}`}
                      placeholder="e.g. Verify KYC docs for new leads"
                      value={delegateForm.title}
                      onChange={(e) => {
                        setDelegateForm({ ...delegateForm, title: e.target.value });
                        if (delegateErrors.title) setDelegateErrors({ ...delegateErrors, title: '' });
                      }}
                    />
                    {delegateErrors.title && <div className="invalid-feedback d-block">{delegateErrors.title}</div>}
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Assign To Team Member *</label>
                    <EmployeeSearchSelect
                      employees={delegateCandidates}
                      value={delegateForm.employeeCode}
                      invalid={Boolean(delegateErrors.employeeCode)}
                      placeholder="Type team member name or EMP-XXXX..."
                      onChange={(emp) => {
                        setDelegateForm({ ...delegateForm, employeeCode: emp ? emp.employeeCode : '' });
                        if (delegateErrors.employeeCode) setDelegateErrors({ ...delegateErrors, employeeCode: '' });
                      }}
                    />
                    {delegateErrors.employeeCode && (
                      <div className="invalid-feedback d-block">{delegateErrors.employeeCode}</div>
                    )}
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Priority</label>
                      <select
                        className="form-select rounded-3"
                        value={delegateForm.priority}
                        onChange={(e) => setDelegateForm({ ...delegateForm, priority: e.target.value })}
                      >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Deadline</label>
                      <input
                        type="date"
                        className="form-control rounded-3"
                        value={delegateForm.deadline}
                        onChange={(e) => setDelegateForm({ ...delegateForm, deadline: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="mb-0">
                    <label className="form-label fw-semibold small">Instructions</label>
                    <textarea
                      rows={2}
                      className="form-control rounded-3"
                      placeholder="Details for team member..."
                      value={delegateForm.notes}
                      onChange={(e) => setDelegateForm({ ...delegateForm, notes: e.target.value })}
                    />
                  </div>
                </div>
                <div className="modal-footer border-top p-3 d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-3 px-4"
                    onClick={() => setDelegateParent(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary rounded-3 px-4 fw-bold" disabled={isCreatingTask}>
                    {isCreatingTask ? <ButtonSpinner label="Delegating..." /> : 'Assign to Member'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* UNIFIED SAFE STATUS & PROGRESS UPDATE MODAL */}
      {liveActiveTask && (
        <div className="modal show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg" style={{ maxHeight: '88vh' }}>
              <div className="modal-header border-bottom px-3 py-2.5">
                <div>
                  <h6 className="modal-title fw-bold mb-0">{liveActiveTask.title}</h6>
                  <small className="text-secondary" style={{ fontSize: '11.5px' }}>
                    {liveActiveTask.isTeamTask
                      ? 'Team Lead Progress Report to Branch / Super Admin'
                      : `Reporting to: ${liveActiveTask.assignedByName || 'Team Lead / Admin'}`}
                  </small>
                </div>
                <button type="button" className="btn-close" onClick={() => setActiveTaskModal(null)}></button>
              </div>

              <div className="modal-body p-3">
                {/* Explicit Status Selector Bar (no accidental 1-click toggle) */}
                <div className="p-2.5 rounded-3 bg-body-tertiary border mb-2.5">
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <div className="d-flex flex-wrap gap-1.5">
                      {(['In Progress', 'Under Review', 'Completed'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          className={`btn btn-sm rounded-pill px-2.5 py-0.5 fw-semibold ${
                            selectedStatus === st
                              ? st === 'Completed'
                                ? 'btn-success'
                                : st === 'Under Review'
                                ? 'btn-warning text-dark'
                                : 'btn-primary'
                              : 'btn-outline-secondary'
                          }`}
                          style={{ fontSize: '11.5px' }}
                          onClick={() => setSelectedStatus(st)}
                        >
                          {selectedStatus === st && <i className="bi bi-check-lg me-1"></i>}
                          {st}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary rounded-pill px-3 py-1 fw-bold flex-shrink-0"
                      style={{ fontSize: '11.5px' }}
                      disabled={isUpdatingStatus || selectedStatus === liveActiveTask.status}
                      onClick={handleApplyStatusOnly}
                    >
                      {isUpdatingStatus ? <ButtonSpinner label="Updating..." /> : 'Apply Status'}
                    </button>
                  </div>
                </div>

                {/* Live Chat Discussion Thread */}
                <div className="small fw-bold text-secondary mb-1.5" style={{ fontSize: '11.5px' }}>
                  <i className="bi bi-chat-dots-fill text-info me-1.5"></i>
                  Team Discussion &amp; Comments ({liveActiveTask.updates.length})
                </div>
                <div className="d-flex flex-column gap-2 mb-2.5 p-2 rounded-3 bg-body-tertiary border" style={{ maxHeight: 185, overflowY: 'auto' }}>
                  {liveActiveTask.updates.length === 0 ? (
                    <div className="text-center text-secondary small py-4">
                      No comments yet. Start the conversation below!
                    </div>
                  ) : (
                    liveActiveTask.updates.map((u, idx) => {
                      const isMine = u.authorCode && u.authorCode === currentUser?.employeeCode;
                      return (
                        <div
                          key={u._id || idx}
                          className={`d-flex flex-column ${isMine ? 'align-items-end' : 'align-items-start'}`}
                        >
                          <div
                            className={`p-2.5 rounded-3 border ${
                              isMine
                                ? 'bg-primary-subtle border-primary-subtle'
                                : 'bg-body border-secondary-subtle'
                            }`}
                            style={{ maxWidth: '85%' }}
                          >
                            <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                              <span className="fw-bold small text-body">
                                {isMine ? 'You' : u.authorName}
                                {u.statusSnapshot ? (
                                  <span className="badge bg-info-subtle text-info ms-1.5" style={{ fontSize: '10px' }}>
                                    {u.statusSnapshot}
                                  </span>
                                ) : null}
                              </span>
                              <span className="text-secondary" style={{ fontSize: '10.5px' }}>
                                {u.createdAt ? new Date(u.createdAt).toLocaleString('en-IN') : ''}
                              </span>
                            </div>
                            <div className="small text-body">{u.message}</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Instant Chat Reply Input */}
                <form onSubmit={handleSendChatComment} className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control rounded-3"
                    placeholder={
                      liveActiveTask.isTeamTask
                        ? 'Write a progress message for Branch / Super Admin...'
                        : 'Write a comment or reply to your Team Leader / Member...'
                    }
                    value={progressNote}
                    onChange={(e) => setProgressNote(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary rounded-3 px-4 fw-bold flex-shrink-0"
                    disabled={isPostingUpdate || !progressNote.trim()}
                  >
                    {isPostingUpdate ? <ButtonSpinner label="Sending..." /> : 'Send'}
                  </button>
                </form>
              </div>

              <div className="modal-footer border-top p-3 d-flex justify-content-end">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-3 px-4"
                  onClick={() => setActiveTaskModal(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeTasks;
