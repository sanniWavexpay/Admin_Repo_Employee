import React, { useState, useMemo } from 'react';
import { useAppSelector } from '../../store';
import {
  useGetTasksQuery,
  useGetTeamsQuery,
  useGetEmployeesQuery,
  useGetDepartmentsQuery,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
  useUpdateTaskStatusMutation,
  useCreateTaskMutation,
  useAddTaskUpdateMutation,
  useDeleteTaskMutation,
} from '../../store/api/apiSlice';
import { validateRequiredText } from '../../utils/validators';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';
import DateRangePicker from '../../components/DateRangePicker';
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
  department: string;
  branchId: string;
  assignee: {
    name: string;
    avatar: string;
    code: string;
  };
  priority: 'High' | 'Medium' | 'Low';
  priorityBadge: string;
  dueDate: string;
  status: 'In Progress' | 'Under Review' | 'Completed' | 'Overdue';
  statusBadge: string;
  progress: number;
  teamId?: string | null;
  teamName?: string;
  isTeamTask?: boolean;
  parentTaskId?: string | null;
  assignedByName?: string;
  updates: TaskUpdateEntry[];
}

interface TeamMemberItem {
  userId?: string;
  employeeCode: string;
  name: string;
  designation?: string;
  avatar?: string;
}

interface TeamRecord {
  _id: string;
  name: string;
  description?: string;
  branchId: string;
  branchName?: string;
  department: string;
  teamLead: TeamMemberItem;
  members: TeamMemberItem[];
}

const getInitials = (name: string) =>
  (name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

const ProjectDashboard: React.FC = () => {
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);
  const isSuperAdmin = currentUser?.role === 'super_admin';
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const selectableBranches = useMemo(() => branches.filter((b) => b.id !== 'all'), [branches]);
  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  const [activeTab, setActiveTab] = useState<'tasks' | 'teams'>('tasks');

  const effectiveBranchId = isSuperAdmin ? activeBranchId : currentUser?.branchId || activeBranchId;

  const { data: apiTasksData, isLoading: isLoadingTasks, refetch: refetchTasks } = useGetTasksQuery(
    effectiveBranchId === 'all' ? undefined : { branchId: effectiveBranchId },
    { refetchOnMountOrArgChange: true }
  );
  const { data: apiTeamsData, isLoading: isLoadingTeams, refetch: refetchTeams } = useGetTeamsQuery(
    effectiveBranchId === 'all' ? undefined : { branchId: effectiveBranchId },
    { refetchOnMountOrArgChange: true }
  );
  const { data: apiEmployeesData } = useGetEmployeesQuery(
    isSuperAdmin || effectiveBranchId === 'all' ? undefined : { branchId: effectiveBranchId },
    { refetchOnMountOrArgChange: true }
  );
  const { data: apiDepartmentsData } = useGetDepartmentsQuery();
  const departmentOptions: string[] = useMemo(
    () => (apiDepartmentsData?.data || []).map((d: any) => d.name),
    [apiDepartmentsData]
  );

  const [createTeamApi, { isLoading: isSavingTeam }] = useCreateTeamMutation();
  const [updateTeamApi, { isLoading: isUpdatingTeam }] = useUpdateTeamMutation();
  const [deleteTeamApi] = useDeleteTeamMutation();
  const [updateTaskStatusApi] = useUpdateTaskStatusMutation();
  const [createTaskApi, { isLoading: isCreatingTask }] = useCreateTaskMutation();
  const [addTaskUpdateApi, { isLoading: isPostingUpdate }] = useAddTaskUpdateMutation();
  const [deleteTaskApi] = useDeleteTaskMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});

  // Task Activity Thread Modal
  const [threadTask, setThreadTask] = useState<TaskItem | null>(null);
  const [threadMessage, setThreadMessage] = useState('');

  // Assign Task Modal State
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [taskErrors, setTaskErrors] = useState<Record<string, string>>({});
  const [newTask, setNewTask] = useState({
    assignMode: 'team' as 'team' | 'individual',
    teamId: '',
    employeeCode: '',
    title: '',
    department: 'Engineering',
    priority: 'High' as TaskItem['priority'],
    dueDate: '',
    notes: '',
  });

  // Team Builder Modal State
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamRecord | null>(null);
  const [teamErrors, setTeamErrors] = useState<Record<string, string>>({});
  const [leadSearch, setLeadSearch] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [teamForm, setTeamForm] = useState({
    name: '',
    department: 'Engineering',
    branchId: '',
    description: '',
    teamLeadCode: '',
    memberCodes: [] as string[],
  });

  const teams: TeamRecord[] = useMemo(() => apiTeamsData?.data || [], [apiTeamsData]);

  const employeesList = useMemo(() => {
    const list = apiEmployeesData?.data || [];
    return list.filter((e: any) => e.role !== 'super_admin');
  }, [apiEmployeesData]);

  const tasks: TaskItem[] = useMemo(() => {
    const raw = apiTasksData?.data || [];
    const badgeMap: Record<string, string> = {
      'In Progress': 'bg-primary-subtle text-primary',
      'Under Review': 'bg-amber-subtle text-amber',
      Completed: 'bg-success-subtle text-success',
      Overdue: 'bg-danger-subtle text-danger',
    };
    const priorityBadgeMap: Record<string, string> = {
      High: 'bg-danger-subtle text-danger',
      Urgent: 'bg-danger-subtle text-danger',
      Medium: 'bg-warning-subtle text-warning',
      Low: 'bg-info-subtle text-info',
      Normal: 'bg-secondary-subtle text-secondary',
    };

    return raw.map((t: any) => {
      const st = (t.status === 'Review' ? 'Under Review' : t.status || 'In Progress') as TaskItem['status'];
      const pr = (t.priority === 'Urgent' ? 'High' : t.priority || 'Medium') as TaskItem['priority'];
      return {
        id: t._id || t.id,
        title: t.title,
        department: t.department || 'Engineering',
        branchId: t.branchId || 'all',
        assignee: {
          name: t.assignedTo || 'Unassigned',
          avatar: t.avatar || '',
          code: t.employeeCode || '—',
        },
        priority: pr,
        priorityBadge: priorityBadgeMap[pr] || 'bg-primary-subtle text-primary',
        dueDate: t.deadline || 'Ongoing',
        status: st,
        statusBadge: badgeMap[st] || 'bg-primary-subtle text-primary',
        progress: st === 'Completed' ? 100 : st === 'Under Review' ? 85 : 45,
        teamId: t.teamId || null,
        teamName: t.teamName || '',
        isTeamTask: Boolean(t.isTeamTask),
        parentTaskId: t.parentTaskId || null,
        assignedByName: t.assignedBy?.name || '',
        updates: Array.isArray(t.updates) ? t.updates : [],
      };
    });
  }, [apiTasksData]);

  // Keep threadTask synced when refetchTasks updates apiTasksData
  const liveThreadTask = useMemo(() => {
    if (!threadTask) return null;
    return tasks.find((t) => t.id === threadTask.id) || threadTask;
  }, [tasks, threadTask]);

  const subTasksByParent = useMemo(() => {
    const map: Record<string, TaskItem[]> = {};
    for (const t of tasks) {
      if (t.parentTaskId) {
        if (!map[t.parentTaskId]) map[t.parentTaskId] = [];
        map[t.parentTaskId].push(t);
      }
    }
    return map;
  }, [tasks]);

  const rootTasks = useMemo(() => tasks.filter((t) => !t.parentTaskId), [tasks]);

  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });

  const filteredTasks = useMemo(() => {
    return rootTasks.filter((t) => {
      if (activeBranchId !== 'all' && t.branchId !== 'all' && t.branchId !== activeBranchId) {
        return false;
      }
      const d = String(t.dueDate || '').slice(0, 10);
      if (dateRange.start && d && d !== 'Ongoing' && d < dateRange.start) return false;
      if (dateRange.end && d && d !== 'Ongoing' && d > dateRange.end) return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) {
        return false;
      }
      if (deptFilter !== 'ALL' && t.department !== deptFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchName = t.assignee.name.toLowerCase().includes(q);
        const matchCode = t.assignee.code.toLowerCase().includes(q);
        const matchTeam = (t.teamName || '').toLowerCase().includes(q);
        if (!matchTitle && !matchName && !matchCode && !matchTeam) return false;
      }
      return true;
    });
  }, [rootTasks, activeBranchId, dateRange, statusFilter, deptFilter, searchQuery]);

  const metrics = useMemo(() => {
    const scoped = filteredTasks;
    const totalCount = scoped.length;
    const completedCount = scoped.filter((t) => t.status === 'Completed').length;
    const inProgressCount = scoped.filter((t) => t.status === 'In Progress' || t.status === 'Under Review').length;
    const overdueCount = scoped.filter((t) => t.status === 'Overdue').length;
    const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    return { totalCount, completedCount, inProgressCount, overdueCount, completionRate };
  }, [filteredTasks]);

  const toggleExpand = (taskId: string) => {
    setExpandedTaskIds((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const handleStatusChange = async (id: string, newStatus: TaskItem['status']) => {
    try {
      await updateTaskStatusApi({ id, status: newStatus }).unwrap();
      await refetchTasks();
      showToast(`Task status updated to "${newStatus}"!`, 'success', 'Status Updated');
    } catch (err: any) {
      showToast(err?.data?.message || 'Unable to update task status.', 'error', 'Update Failed');
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!window.confirm('Delete this task (and any sub-tasks under it)?')) return;
    try {
      await deleteTaskApi(id).unwrap();
      await refetchTasks();
      showToast('Task deleted.', 'info', 'Removed');
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to delete task.', 'error');
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    const titleErr = validateRequiredText(newTask.title, 'Task Title', 3, 140);
    if (!titleErr.isValid) errors.title = titleErr.message;

    if (newTask.assignMode === 'team' && !newTask.teamId) {
      errors.teamId = 'Please select a Team Group.';
    }
    if (newTask.assignMode === 'individual' && !newTask.employeeCode) {
      errors.employeeCode = 'Please select an Employee.';
    }
    if (!newTask.dueDate) {
      errors.dueDate = 'Please choose a deadline date.';
    }

    if (Object.keys(errors).length > 0) {
      setTaskErrors(errors);
      return;
    }
    setTaskErrors({});

    try {
      const payload: any = {
        title: newTask.title.trim(),
        department: newTask.department,
        priority: newTask.priority,
        deadline: newTask.dueDate,
        notes: newTask.notes.trim(),
        branchId: activeBranchId === 'all' ? 'all' : activeBranchId,
      };
      if (newTask.assignMode === 'team') {
        payload.teamId = newTask.teamId;
      } else {
        payload.employeeCode = newTask.employeeCode;
      }

      const res = await createTaskApi(payload).unwrap();
      await refetchTasks();
      setIsNewTaskModalOpen(false);
      setNewTask({
        assignMode: teams.length > 0 ? 'team' : 'individual',
        teamId: '',
        employeeCode: '',
        title: '',
        department: 'Engineering',
        priority: 'High',
        dueDate: '',
        notes: '',
      });
      showToast(res?.message || 'Task assigned successfully!', 'success', 'Task Assigned');
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to assign task.', 'error', 'Assignment Failed');
    }
  };

  const handlePostThreadUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveThreadTask || !threadMessage.trim()) return;
    try {
      await addTaskUpdateApi({ id: liveThreadTask.id, message: threadMessage.trim() }).unwrap();
      setThreadMessage('');
      await refetchTasks();
      showToast('Update posted to task thread!', 'success');
    } catch (err: any) {
      showToast(err?.data?.message || 'Could not post update.', 'error');
    }
  };

  // Team Builder Helpers
  const openCreateTeamModal = () => {
    setEditingTeam(null);
    setTeamErrors({});
    setLeadSearch('');
    setMemberSearch('');
    const defaultBranchId = isSuperAdmin
      ? activeBranchId !== 'all'
        ? activeBranchId
        : selectableBranches[0]?.id || ''
      : currentUser?.branchId || activeBranchId;
    setTeamForm({
      name: '',
      department: 'Engineering',
      branchId: defaultBranchId,
      description: '',
      teamLeadCode: '',
      memberCodes: [],
    });
    setIsTeamModalOpen(true);
  };

  const openEditTeamModal = (team: TeamRecord) => {
    setEditingTeam(team);
    setTeamErrors({});
    setLeadSearch('');
    setMemberSearch('');
    setTeamForm({
      name: team.name,
      department: team.department || 'Engineering',
      branchId: team.branchId || '',
      description: team.description || '',
      teamLeadCode: team.teamLead.employeeCode,
      memberCodes: team.members.map((m) => m.employeeCode),
    });
    setIsTeamModalOpen(true);
  };

  const toggleTeamMember = (empCode: string) => {
    setTeamForm((prev) => ({
      ...prev,
      memberCodes: prev.memberCodes.includes(empCode)
        ? prev.memberCodes.filter((c) => c !== empCode)
        : [...prev.memberCodes, empCode],
    }));
  };

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    const nameErr = validateRequiredText(teamForm.name, 'Team Name', 2, 60);
    if (!nameErr.isValid) errors.name = nameErr.message;
    if (!teamForm.branchId || teamForm.branchId === 'all') {
      errors.branchId = 'Please select a Branch / Zone for this team.';
    }
    if (!teamForm.teamLeadCode) errors.teamLeadCode = 'Please select a Team Leader.';

    if (Object.keys(errors).length > 0) {
      setTeamErrors(errors);
      return;
    }
    setTeamErrors({});

    const chosenBranch = selectableBranches.find((b) => b.id === teamForm.branchId);
    const cleanBranchName = chosenBranch?.name?.replace(/^\?+\s*/, '') || activeBranch?.name?.replace(/^\?+\s*/, '');

    try {
      if (editingTeam) {
        const res = await updateTeamApi({
          id: editingTeam._id,
          name: teamForm.name.trim(),
          department: teamForm.department,
          branchId: teamForm.branchId,
          description: teamForm.description.trim(),
          teamLeadCode: teamForm.teamLeadCode,
          memberCodes: teamForm.memberCodes,
        }).unwrap();
        showToast(res?.message || 'Team updated successfully!', 'success', 'Team Saved');
      } else {
        const res = await createTeamApi({
          name: teamForm.name.trim(),
          department: teamForm.department,
          description: teamForm.description.trim(),
          branchId: teamForm.branchId,
          branchName: cleanBranchName,
          teamLeadCode: teamForm.teamLeadCode,
          memberCodes: teamForm.memberCodes,
        }).unwrap();
        showToast(res?.message || 'Team created successfully!', 'success', 'Team Created');
      }
      await refetchTeams();
      setIsTeamModalOpen(false);
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to save team.', 'error', 'Save Failed');
    }
  };

  const handleDeleteTeam = async (team: TeamRecord) => {
    if (!window.confirm(`Delete team "${team.name}"? Existing tasks will remain intact.`)) return;
    try {
      await deleteTeamApi(team._id).unwrap();
      await refetchTeams();
      showToast(`Team "${team.name}" removed.`, 'info');
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to delete team.', 'error');
    }
  };

  const branchScopedEmployees = useMemo(() => {
    if (!teamForm.branchId || teamForm.branchId === 'all') return employeesList;
    const matched = employeesList.filter((emp: any) => emp.branchId === teamForm.branchId);
    return matched.length > 0 ? matched : employeesList;
  }, [employeesList, teamForm.branchId]);

  const filteredLeadCandidates = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    if (!q) return branchScopedEmployees;
    const pool = branchScopedEmployees;
    const inBranch = pool.filter(
      (emp: any) =>
        emp.name?.toLowerCase().includes(q) ||
        emp.employeeCode?.toLowerCase().includes(q) ||
        emp.designation?.toLowerCase().includes(q)
    );
    if (inBranch.length > 0) return inBranch;
    return employeesList.filter(
      (emp: any) =>
        emp.name?.toLowerCase().includes(q) ||
        emp.employeeCode?.toLowerCase().includes(q) ||
        emp.designation?.toLowerCase().includes(q)
    );
  }, [branchScopedEmployees, employeesList, leadSearch]);

  const filteredMemberCandidates = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    const matchFn = (emp: any) => {
      if (emp.employeeCode === teamForm.teamLeadCode) return false;
      if (!q) return true;
      return (
        emp.name?.toLowerCase().includes(q) ||
        emp.employeeCode?.toLowerCase().includes(q) ||
        emp.designation?.toLowerCase().includes(q)
      );
    };
    const inBranch = branchScopedEmployees.filter(matchFn);
    if (inBranch.length > 0 || !q) return inBranch;
    return employeesList.filter(matchFn);
  }, [branchScopedEmployees, employeesList, teamForm.teamLeadCode, memberSearch]);

  return (
    <div className="container-fluid py-3 px-3 px-md-4">
      {/* Row 1: Clean Page Header + Primary Actions */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', width: 44, height: 44 }}
          >
            <i className="bi bi-diagram-3-fill fs-4"></i>
          </div>
          <div>
            <h4 className="fw-bold mb-0 text-body">Teams &amp; Task Delegation</h4>
            <p className="text-secondary small mb-0">
              Create Teams, appoint Team Leaders, assign tasks, and track progress across branches
            </p>
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
          <DateRangePicker
            defaultAll
            onApply={(s, e) =>
              setDateRange({
                start: s ? s.format('YYYY-MM-DD') : '',
                end: e ? e.format('YYYY-MM-DD') : '',
              })
            }
          />
          <button
            type="button"
            className="btn btn-outline-primary rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1.5 text-nowrap"
            onClick={openCreateTeamModal}
          >
            <i className="bi bi-person-plus-fill"></i>
            <span>Create Team</span>
          </button>

          <button
            type="button"
            className="btn d-inline-flex align-items-center gap-2 shadow-sm rounded-3 px-3 py-2 fw-bold text-white text-nowrap"
            style={{
              background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
              border: 'none',
            }}
            onClick={() => {
              setNewTask((prev) => ({
                ...prev,
                assignMode: teams.length > 0 ? 'team' : 'individual',
                teamId: teams[0]?._id || '',
              }));
              setIsNewTaskModalOpen(true);
            }}
          >
            <i className="bi bi-plus-circle-fill fs-6"></i>
            <span>Assign Task</span>
          </button>
        </div>
      </div>

      {/* Row 2: Dedicated Clean Pill Tab Switcher */}
      <div className="mb-4">
        <div className="d-inline-flex align-items-center gap-1 bg-body-tertiary p-1 rounded-3 border shadow-sm">
          <button
            type="button"
            className={`btn btn-sm rounded-2 px-3 py-1.5 fw-semibold text-nowrap ${
              activeTab === 'tasks' ? 'btn-primary shadow-sm' : 'btn-link text-body text-decoration-none'
            }`}
            onClick={() => setActiveTab('tasks')}
          >
            <i className="bi bi-kanban me-1.5"></i>Tasks &amp; Delegation
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-2 px-3 py-1.5 fw-semibold text-nowrap ${
              activeTab === 'teams' ? 'btn-primary shadow-sm' : 'btn-link text-body text-decoration-none'
            }`}
            onClick={() => setActiveTab('teams')}
          >
            <i className="bi bi-people-fill me-1.5"></i>Teams &amp; Leaders ({teams.length})
          </button>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="row g-3 mb-4 align-items-stretch">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary" style={{ fontSize: '11px' }}>
                Active Teams
              </span>
              <div className="rounded-3 p-2 bg-primary-subtle text-primary">
                <i className="bi bi-diagram-3 fs-5"></i>
              </div>
            </div>
            <h3 className="fw-bold mb-0 text-body">{teams.length}&nbsp;Teams</h3>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between small">
              <span className="badge rounded-pill bg-primary-subtle text-primary px-2 py-0.5">Lead + Members</span>
              <span className="text-secondary">{employeesList.length} Staff Available</span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary" style={{ fontSize: '11px' }}>
                Open Tasks
              </span>
              <div className="rounded-3 p-2 bg-purple-subtle text-purple">
                <i className="bi bi-list-task fs-5"></i>
              </div>
            </div>
            <h3 className="fw-bold mb-0 text-body">{metrics.inProgressCount}&nbsp;Active</h3>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between small">
              <span className="badge rounded-pill bg-purple-subtle text-purple px-2 py-0.5">
                {new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
              </span>
              <span className="text-secondary">{metrics.totalCount} Total Assigned</span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary" style={{ fontSize: '11px' }}>
                Completed Deliverables
              </span>
              <div className="rounded-3 p-2 bg-success-subtle text-success">
                <i className="bi bi-check-all fs-5"></i>
              </div>
            </div>
            <h3 className="fw-bold mb-0 text-body">{metrics.completedCount}&nbsp;Tasks</h3>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between small">
              <span className="badge rounded-pill bg-success-subtle text-success px-2 py-0.5">
                {metrics.completionRate}% Done
              </span>
              <span className="text-secondary">Live Synced</span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card adminuiux-card glass-card p-3 rounded-4 h-100 border-0 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-uppercase small fw-semibold text-secondary" style={{ fontSize: '11px' }}>
                Overdue Escalations
              </span>
              <div className="rounded-3 p-2 bg-danger-subtle text-danger">
                <i className="bi bi-exclamation-triangle-fill fs-5"></i>
              </div>
            </div>
            <h3 className="fw-bold mb-0 text-body">{metrics.overdueCount}&nbsp;Tasks</h3>
            <div className="mt-2 pt-2 border-top d-flex align-items-center justify-content-between small">
              <span className="badge rounded-pill bg-danger-subtle text-danger px-2 py-0.5">Attention</span>
              <span className="text-secondary">Priority Tracking</span>
            </div>
          </div>
        </div>
      </div>

      {/* TAB 1: TEAMS & LEADERS */}
      {activeTab === 'teams' && (
        <div className="row g-3 mb-4">
          {isLoadingTeams ? (
            <div className="col-12">
              <SectionLoader message="Loading teams & leaders..." minHeight="200px" />
            </div>
          ) : teams.length === 0 ? (
            <div className="col-12">
              <div className="card adminuiux-card glass-card p-5 rounded-4 border-0 shadow-sm text-center">
                <i className="bi bi-people fs-1 text-primary mb-2 d-block"></i>
                <h5 className="fw-bold text-body">No Team Groups Created Yet</h5>
                <p className="text-secondary small mb-3">
                  Create a Team, appoint a Team Leader, and add employees so you can delegate tasks cleanly.
                </p>
                <div>
                  <button type="button" className="btn btn-primary rounded-3 px-4 fw-semibold" onClick={openCreateTeamModal}>
                    <i className="bi bi-plus-lg me-1"></i>Create First Team
                  </button>
                </div>
              </div>
            </div>
          ) : (
            teams.map((team) => {
              const teamTaskCount = rootTasks.filter((t) => t.teamId === team._id).length;
              return (
                <div key={team._id} className="col-12 col-md-6 col-xl-4">
                  <div className="card adminuiux-card glass-card p-4 rounded-4 border-0 shadow-sm h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                        <div>
                          <div className="d-flex align-items-center gap-1.5 flex-wrap mb-1.5">
                            <span className="badge rounded-pill bg-primary-subtle text-primary small">
                              {team.department}
                            </span>
                            <span className="badge rounded-pill bg-info-subtle text-info small">
                              <i className="bi bi-geo-alt-fill me-1"></i>
                              {team.branchName?.replace(/^\?+\s*/, '') || team.branchId}
                            </span>
                          </div>
                          <h5 className="fw-bold mb-0 text-body">{team.name}</h5>
                        </div>
                        <span className="badge rounded-pill bg-body-secondary text-secondary small">
                          {teamTaskCount} Tasks
                        </span>
                      </div>

                      {team.description && (
                        <p className="text-secondary small mb-3">{team.description}</p>
                      )}

                      {/* Team Leader Highlight */}
                      <div className="p-2.5 rounded-3 bg-warning-subtle border border-warning-subtle mb-3 d-flex align-items-center gap-2.5">
                        {team.teamLead.avatar ? (
                          <img
                            src={team.teamLead.avatar}
                            alt={team.teamLead.name}
                            className="rounded-circle object-fit-cover border flex-shrink-0"
                            style={{ width: 38, height: 38 }}
                          />
                        ) : (
                          <div
                            className="rounded-circle bg-warning text-dark d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                            style={{ width: 38, height: 38 }}
                          >
                            {getInitials(team.teamLead.name)}
                          </div>
                        )}
                        <div className="overflow-hidden flex-grow-1">
                          <div className="d-flex align-items-center gap-1.5">
                            <span className="badge bg-warning text-dark" style={{ fontSize: '10px' }}>
                              <i className="bi bi-star-fill me-1"></i>Team Leader
                            </span>
                            <span className="text-secondary font-monospace" style={{ fontSize: '11px' }}>
                              {team.teamLead.employeeCode}
                            </span>
                          </div>
                          <div className="fw-bold text-body small text-truncate">{team.teamLead.name}</div>
                        </div>
                      </div>

                      {/* Members List */}
                      <div className="mb-3">
                        <div className="small fw-semibold text-secondary mb-2">
                          Team Members ({team.members.length})
                        </div>
                        {team.members.length === 0 ? (
                          <div className="text-secondary small fst-italic">No members added yet</div>
                        ) : (
                          <div className="d-flex flex-wrap gap-1.5">
                            {team.members.map((m) => (
                              <span
                                key={m.employeeCode}
                                className="badge rounded-pill bg-body-tertiary text-body border px-2.5 py-1 fw-medium d-inline-flex align-items-center gap-1"
                              >
                                <i className="bi bi-person text-primary"></i>
                                <span>{m.name}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-top d-flex align-items-center justify-content-between gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary rounded-3 px-3 fw-semibold flex-grow-1"
                        onClick={() => openEditTeamModal(team)}
                      >
                        <i className="bi bi-pencil-square me-1"></i>Manage Team
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-3 px-2.5"
                        onClick={() => handleDeleteTeam(team)}
                        title="Delete Team"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: TASKS & DELEGATION */}
      {activeTab === 'tasks' && (
        <>
          {teams.length > 0 && (
            <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm p-3 mb-3">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="small fw-bold text-secondary text-uppercase" style={{ fontSize: '11px' }}>
                    <i className="bi bi-people-fill text-primary me-1"></i>Active Teams:
                  </span>
                  {teams.map((tm) => (
                    <button
                      key={tm._id}
                      type="button"
                      className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 fw-semibold d-inline-flex align-items-center gap-1.5"
                      onClick={() => setActiveTab('teams')}
                    >
                      <span>{tm.name}</span>
                      <span className="badge bg-primary text-white">Lead: {tm.teamLead.name}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-link text-decoration-none fw-semibold p-0"
                  onClick={() => setActiveTab('teams')}
                >
                  Manage Teams &rarr;
                </button>
              </div>
            </div>
          )}
          <div className="card adminuiux-card glass-card rounded-4 border-0 shadow-sm mb-4">
          <div className="p-3 p-md-4 border-bottom">
            <div className="row g-3 align-items-center justify-content-between">
              <div className="col-12 col-xl-auto">
                <div className="d-flex align-items-center gap-1 bg-body-tertiary p-1 rounded-3 flex-wrap">
                  {(['ALL', 'In Progress', 'Under Review', 'Completed', 'Overdue'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`btn btn-sm rounded-2 px-3 fw-semibold ${
                        statusFilter === st ? 'btn-primary shadow-sm' : 'btn-link text-body text-decoration-none'
                      }`}
                      onClick={() => setStatusFilter(st)}
                    >
                      {st === 'ALL' ? `All Tasks (${rootTasks.length})` : st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-12 col-xl-auto d-flex align-items-center gap-2 flex-wrap">
                <select
                  className="form-select form-select-sm rounded-3 shadow-none"
                  style={{ width: '170px' }}
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                >
                  <option value="ALL">All Departments</option>
                  {departmentOptions.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>

                <div className="input-group input-group-sm rounded-3" style={{ minWidth: '210px', width: 'auto' }}>
                  <span className="input-group-text bg-body border-end-0">
                    <i className="bi bi-search text-secondary"></i>
                  </span>
                  <input
                    type="search"
                    className="form-control bg-body border-start-0 shadow-none"
                    placeholder="Search task, team, lead..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 text-nowrap">
              <thead className="bg-body-secondary text-secondary small">
                <tr>
                  <th className="ps-3 py-3">Task &amp; Team Hierarchy</th>
                  <th className="py-3">Department</th>
                  <th className="py-3">Team Lead / Assignee</th>
                  <th className="py-3 text-center">Priority</th>
                  <th className="py-3">Due Date</th>
                  <th className="py-3 text-center">Status</th>
                  <th className="py-3 text-center">Updates</th>
                  <th className="pe-3 py-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingTasks ? (
                  <tr>
                    <td colSpan={8} className="p-0 border-0">
                      <SectionLoader message="Loading tasks..." minHeight="200px" />
                    </td>
                  </tr>
                ) : filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-5 text-secondary">
                      <i className="bi bi-clipboard2-check fs-1 d-block mb-2 text-muted"></i>
                      No tasks found. Click <strong>Assign Task</strong> to delegate work to a Team Leader or Employee.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => {
                    const children = subTasksByParent[task.id] || [];
                    const isExpanded = Boolean(expandedTaskIds[task.id]);

                    return (
                      <React.Fragment key={task.id}>
                        <tr>
                          <td className="ps-3">
                            <div className="d-flex align-items-center gap-2">
                              {children.length > 0 && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-secondary rounded-circle p-0 d-inline-flex align-items-center justify-content-center flex-shrink-0"
                                  style={{ width: 26, height: 26 }}
                                  onClick={() => toggleExpand(task.id)}
                                  title="Show delegated sub-tasks"
                                >
                                  <i className={`bi ${isExpanded ? 'bi-chevron-down' : 'bi-chevron-right'}`} style={{ fontSize: '11px' }}></i>
                                </button>
                              )}
                              <div>
                                <div className="fw-bold text-body small">{task.title}</div>
                                <div className="d-flex align-items-center gap-1.5 mt-0.5">
                                  {task.teamName && (
                                    <span className="badge bg-info-subtle text-info" style={{ fontSize: '10.5px' }}>
                                      <i className="bi bi-people me-1"></i>{task.teamName}
                                    </span>
                                  )}
                                  {children.length > 0 && (
                                    <button
                                      type="button"
                                      className="btn btn-link btn-sm p-0 text-decoration-none text-primary"
                                      style={{ fontSize: '11px' }}
                                      onClick={() => toggleExpand(task.id)}
                                    >
                                      {children.length} Sub-task{children.length > 1 ? 's' : ''}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="badge rounded-pill bg-body-secondary text-secondary small py-0.5 px-2">
                              {task.department}
                            </span>
                          </td>

                          <td>
                            <div className="d-flex align-items-center gap-2">
                              {task.assignee.avatar ? (
                                <img
                                  src={task.assignee.avatar}
                                  alt=""
                                  className="rounded-circle object-fit-cover border"
                                  style={{ width: 32, height: 32 }}
                                />
                              ) : (
                                <div
                                  className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold border"
                                  style={{ width: 32, height: 32, fontSize: '11px' }}
                                >
                                  {getInitials(task.assignee.name)}
                                </div>
                              )}
                              <div>
                                <div className="fw-semibold text-body small">
                                  {task.assignee.name}
                                  {task.isTeamTask && (
                                    <span className="badge bg-warning-subtle text-warning ms-1" style={{ fontSize: '9.5px' }}>
                                      Team Lead
                                    </span>
                                  )}
                                </div>
                                <span className="text-secondary small font-monospace" style={{ fontSize: '11px' }}>
                                  {task.assignee.code}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="text-center">
                            <span className={`badge rounded-pill small px-2.5 py-1 ${task.priorityBadge}`}>
                              {task.priority}
                            </span>
                          </td>

                          <td>
                            <span className={`small ${task.status === 'Overdue' ? 'text-danger fw-bold' : 'text-secondary'}`}>
                              <i className="bi bi-calendar-event me-1"></i>{task.dueDate}
                            </span>
                          </td>

                          <td className="text-center">
                            <span className={`badge rounded-pill small px-2.5 py-1 ${task.statusBadge}`}>
                              {task.status}
                            </span>
                          </td>

                          <td className="text-center">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-info rounded-pill px-2.5 py-1"
                              onClick={() => setThreadTask(task)}
                            >
                              <i className="bi bi-chat-dots me-1"></i>
                              {task.updates.length}
                            </button>
                          </td>

                          <td className="pe-4 text-end">
                            <div className="d-inline-flex align-items-center gap-1">
                              <div className="dropdown">
                                <button
                                  className="btn btn-sm btn-outline-secondary dropdown-toggle rounded-3 px-2 py-1 small"
                                  type="button"
                                  data-bs-toggle="dropdown"
                                >
                                  Status
                                </button>
                                <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 rounded-3 py-1">
                                  {(['In Progress', 'Under Review', 'Completed', 'Overdue'] as const).map((st) => (
                                    <li key={st}>
                                      <button
                                        type="button"
                                        className="dropdown-item small py-1.5"
                                        onClick={() => handleStatusChange(task.id, st)}
                                      >
                                        {st}
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger rounded-3 px-2 py-1"
                                onClick={() => handleDeleteTask(task.id)}
                                title="Delete Task"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expanded Sub-tasks delegated by Team Leader */}
                        {isExpanded &&
                          children.map((sub) => (
                            <tr key={sub.id} className="bg-body-tertiary">
                              <td className="ps-5">
                                <div className="d-flex align-items-center gap-2">
                                  <i className="bi bi-arrow-return-right text-primary"></i>
                                  <div>
                                    <div className="fw-semibold text-body small">{sub.title}</div>
                                    <span className="text-secondary" style={{ fontSize: '10.5px' }}>
                                      Delegated by Lead: {sub.assignedByName || task.assignee.name}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className="badge rounded-pill bg-body-secondary text-secondary small">Sub-task</span>
                              </td>
                              <td>
                                <div className="fw-medium text-body small">{sub.assignee.name}</div>
                                <span className="text-secondary font-monospace" style={{ fontSize: '10.5px' }}>
                                  {sub.assignee.code}
                                </span>
                              </td>
                              <td className="text-center">
                                <span className={`badge rounded-pill small ${sub.priorityBadge}`}>{sub.priority}</span>
                              </td>
                              <td className="small text-secondary">{sub.dueDate}</td>
                              <td className="text-center">
                                <span className={`badge rounded-pill small ${sub.statusBadge}`}>{sub.status}</span>
                              </td>
                              <td className="text-center">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-info rounded-pill px-2.5 py-0.5"
                                  onClick={() => setThreadTask(sub)}
                                >
                                  <i className="bi bi-chat-dots me-1"></i>
                                  {sub.updates.length}
                                </button>
                              </td>
                              <td className="pe-4 text-end">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger rounded-3 px-2 py-0.5"
                                  onClick={() => handleDeleteTask(sub.id)}
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </td>
                            </tr>
                          ))}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}

      {/* CREATE / EDIT TEAM MODAL */}
      {isTeamModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white"
                    style={{ background: 'linear-gradient(135deg, #4F46E5, #2563EB)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-people-fill fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0">
                      {editingTeam ? `Edit Team: ${editingTeam.name}` : 'Create Team & Appoint Team Leader'}
                    </h5>
                    <small className="text-secondary">
                      Group employees under a Team Leader for streamlined task delegation
                    </small>
                  </div>
                </div>
                <button type="button" className="btn-close shadow-none" onClick={() => setIsTeamModalOpen(false)}></button>
              </div>

              <form onSubmit={handleSaveTeam} noValidate>
                <div className="modal-body p-4">
                  <div className="row g-3 mb-3">
                    <div className="col-12 col-md-7">
                      <label className="form-label fw-semibold small">Team Name *</label>
                      <input
                        type="text"
                        className={`form-control ${teamErrors.name ? 'is-invalid' : ''}`}
                        placeholder="e.g. Delhi Sales Squad, Core Frontend Team"
                        value={teamForm.name}
                        onChange={(e) => {
                          setTeamForm({ ...teamForm, name: e.target.value });
                          if (teamErrors.name) setTeamErrors({ ...teamErrors, name: '' });
                        }}
                      />
                      {teamErrors.name && <div className="invalid-feedback d-block">{teamErrors.name}</div>}
                    </div>

                    <div className="col-12 col-md-5">
                      <label className="form-label fw-semibold small">Department</label>
                      <select
                        className="form-select"
                        value={teamForm.department}
                        onChange={(e) => setTeamForm({ ...teamForm, department: e.target.value })}
                      >
                        {departmentOptions.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold small">
                        <i className="bi bi-geo-alt-fill text-danger me-1"></i>Branch / Zone *
                      </label>
                      {isSuperAdmin ? (
                        <select
                          className={`form-select ${teamErrors.branchId ? 'is-invalid' : ''}`}
                          value={teamForm.branchId}
                          onChange={(e) => {
                            setTeamForm((prev) => ({
                              ...prev,
                              branchId: e.target.value,
                              teamLeadCode: '',
                              memberCodes: [],
                            }));
                            if (teamErrors.branchId) setTeamErrors({ ...teamErrors, branchId: '' });
                          }}
                        >
                          <option value="">Choose Branch / Zone...</option>
                          {selectableBranches.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name.replace(/^\?+\s*/, '')} ({b.code})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="form-control bg-body-tertiary text-body fw-semibold">
                          <i className="bi bi-lock-fill text-success me-1.5"></i>
                          {selectableBranches.find((b) => b.id === teamForm.branchId)?.name?.replace(/^\?+\s*/, '') ||
                            activeBranch?.name?.replace(/^\?+\s*/, '') ||
                            teamForm.branchId}
                        </div>
                      )}
                      {teamErrors.branchId && <div className="invalid-feedback d-block">{teamErrors.branchId}</div>}
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold small">Description (Optional)</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Short goal or responsibility..."
                        value={teamForm.description}
                        onChange={(e) => setTeamForm({ ...teamForm, description: e.target.value })}
                      />
                    </div>

                    {/* Searchable Team Leader Picker */}
                    <div className="col-12">
                      <div className={`p-3 rounded-3 bg-body-tertiary border ${teamErrors.teamLeadCode ? 'border-danger' : ''}`}>
                        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-2.5">
                          <div>
                            <span className="fw-bold small text-body">
                              <i className="bi bi-star-fill text-warning me-1"></i>Select Team Leader *
                            </span>
                            {teamForm.teamLeadCode && (
                              <span className="badge bg-warning text-dark ms-2">
                                {employeesList.find((e: any) => e.employeeCode === teamForm.teamLeadCode)?.name ||
                                  teamForm.teamLeadCode}
                              </span>
                            )}
                          </div>
                          <input
                            type="search"
                            className="form-control form-control-sm"
                            style={{ maxWidth: 250 }}
                            placeholder="Search leader by name or ID..."
                            value={leadSearch}
                            onChange={(e) => setLeadSearch(e.target.value)}
                          />
                        </div>

                        <div className="row g-2" style={{ maxHeight: 155, overflowY: 'auto' }}>
                          {filteredLeadCandidates.length === 0 ? (
                            <div className="col-12 text-center text-secondary small py-2">
                              No employees found matching &ldquo;{leadSearch}&rdquo;.
                            </div>
                          ) : (
                            filteredLeadCandidates.map((emp: any) => {
                              const isSelected = teamForm.teamLeadCode === emp.employeeCode;
                              return (
                                <div key={emp.employeeCode} className="col-12 col-md-6">
                                  <button
                                    type="button"
                                    className={`w-100 text-start d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 border ${
                                      isSelected
                                        ? 'bg-warning-subtle border-warning text-body shadow-sm'
                                        : 'bg-body text-body'
                                    }`}
                                    onClick={() => {
                                      setTeamForm((prev) => ({
                                        ...prev,
                                        teamLeadCode: emp.employeeCode,
                                        memberCodes: prev.memberCodes.filter((c) => c !== emp.employeeCode),
                                      }));
                                      if (teamErrors.teamLeadCode) {
                                        setTeamErrors({ ...teamErrors, teamLeadCode: '' });
                                      }
                                    }}
                                  >
                                    <div className="overflow-hidden">
                                      <div className="fw-semibold small text-truncate">{emp.name}</div>
                                      <div className="text-secondary text-truncate" style={{ fontSize: '11px' }}>
                                        {emp.employeeCode} &bull; {emp.designation || emp.department}
                                      </div>
                                    </div>
                                    {isSelected && (
                                      <span className="badge bg-warning text-dark flex-shrink-0">
                                        <i className="bi bi-check-lg"></i>
                                      </span>
                                    )}
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                        {teamErrors.teamLeadCode && (
                          <div className="invalid-feedback d-block mt-2">{teamErrors.teamLeadCode}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Multi-select Team Members */}
                  <div className="p-3 rounded-3 bg-body-tertiary border">
                    <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-2.5">
                      <div>
                        <span className="fw-bold small text-body">Add Team Members</span>
                        <span className="badge bg-primary-subtle text-primary ms-2">
                          {teamForm.memberCodes.length} Selected
                        </span>
                      </div>
                      <input
                        type="search"
                        className="form-control form-control-sm"
                        style={{ maxWidth: 230 }}
                        placeholder="Filter employees..."
                        value={memberSearch}
                        onChange={(e) => setMemberSearch(e.target.value)}
                      />
                    </div>

                    <div className="row g-2" style={{ maxHeight: 220, overflowY: 'auto' }}>
                      {filteredMemberCandidates.length === 0 ? (
                        <div className="col-12 text-center text-secondary small py-3">
                          No other employees available in this branch.
                        </div>
                      ) : (
                        filteredMemberCandidates.map((emp: any) => {
                          const checked = teamForm.memberCodes.includes(emp.employeeCode);
                          return (
                            <div key={emp.employeeCode} className="col-12 col-md-6">
                              <label
                                className={`d-flex align-items-center gap-2 p-2 rounded-3 border cursor-pointer ${
                                  checked ? 'bg-primary-subtle border-primary' : 'bg-body'
                                }`}
                                style={{ cursor: 'pointer' }}
                              >
                                <input
                                  type="checkbox"
                                  className="form-check-input mt-0"
                                  checked={checked}
                                  onChange={() => toggleTeamMember(emp.employeeCode)}
                                />
                                <div className="overflow-hidden">
                                  <div className="fw-semibold small text-body text-truncate">{emp.name}</div>
                                  <div className="text-secondary text-truncate" style={{ fontSize: '11px' }}>
                                    {emp.employeeCode} &bull; {emp.designation}
                                  </div>
                                </div>
                              </label>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-3 px-4"
                    onClick={() => setIsTeamModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-3 px-4 fw-bold"
                    disabled={isSavingTeam || isUpdatingTeam}
                  >
                    {isSavingTeam || isUpdatingTeam ? (
                      <ButtonSpinner label="Saving Team..." />
                    ) : editingTeam ? (
                      'Save Team Changes'
                    ) : (
                      'Create Team'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN NEW TASK MODAL */}
      {isNewTaskModalOpen && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1060 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom">
                <div className="d-flex align-items-center gap-2.5">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center text-white"
                    style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', width: 38, height: 38 }}
                  >
                    <i className="bi bi-kanban-fill fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0">Assign Task</h5>
                    <small className="text-secondary">Assign to a Team (via Team Leader) or directly to an Employee</small>
                  </div>
                </div>
                <button type="button" className="btn-close shadow-none" onClick={() => setIsNewTaskModalOpen(false)}></button>
              </div>

              <form onSubmit={handleCreateTask} noValidate>
                <div className="modal-body p-4">
                  {/* Assignment Mode Toggle */}
                  <div className="d-flex gap-2 mb-3 bg-body-tertiary p-1.5 rounded-3 border">
                    <button
                      type="button"
                      className={`btn btn-sm flex-grow-1 rounded-2 fw-semibold ${
                        newTask.assignMode === 'team' ? 'btn-primary shadow-sm' : 'btn-link text-body text-decoration-none'
                      }`}
                      onClick={() => setNewTask({ ...newTask, assignMode: 'team' })}
                    >
                      <i className="bi bi-people-fill me-1.5"></i>Assign to Team (via Team Leader)
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm flex-grow-1 rounded-2 fw-semibold ${
                        newTask.assignMode === 'individual' ? 'btn-primary shadow-sm' : 'btn-link text-body text-decoration-none'
                      }`}
                      onClick={() => setNewTask({ ...newTask, assignMode: 'individual' })}
                    >
                      <i className="bi bi-person-fill me-1.5"></i>Assign to Individual Employee
                    </button>
                  </div>

                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold small">Task Title *</label>
                      <input
                        type="text"
                        className={`form-control ${taskErrors.title ? 'is-invalid' : ''}`}
                        placeholder="e.g. Complete Q4 Client Onboarding & Verification"
                        value={newTask.title}
                        onChange={(e) => {
                          setNewTask({ ...newTask, title: e.target.value });
                          if (taskErrors.title) setTaskErrors({ ...taskErrors, title: '' });
                        }}
                      />
                      {taskErrors.title && <div className="invalid-feedback d-block">{taskErrors.title}</div>}
                    </div>

                    {newTask.assignMode === 'team' ? (
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold small">Select Team Group *</label>
                        <select
                          className={`form-select ${taskErrors.teamId ? 'is-invalid' : ''}`}
                          value={newTask.teamId}
                          onChange={(e) => {
                            const selected = teams.find((tm) => tm._id === e.target.value);
                            setNewTask({
                              ...newTask,
                              teamId: e.target.value,
                              department: selected?.department || newTask.department,
                            });
                            if (taskErrors.teamId) setTaskErrors({ ...taskErrors, teamId: '' });
                          }}
                        >
                          <option value="">Choose Team...</option>
                          {teams.map((t) => (
                            <option key={t._id} value={t._id}>
                              {t.name} &bull; {t.branchName?.replace(/^\?+\s*/, '') || t.branchId} (Lead: {t.teamLead.name} &bull; {t.members.length} members)
                            </option>
                          ))}
                        </select>
                        {taskErrors.teamId && <div className="invalid-feedback d-block">{taskErrors.teamId}</div>}
                      </div>
                    ) : (
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold small">Select Employee *</label>
                        <EmployeeSearchSelect
                          employees={employeesList}
                          value={newTask.employeeCode}
                          invalid={Boolean(taskErrors.employeeCode)}
                          placeholder="Type employee name or EMP-XXXX..."
                          onChange={(emp) => {
                            setNewTask({
                              ...newTask,
                              employeeCode: emp ? emp.employeeCode : '',
                              department: emp?.department || newTask.department,
                            });
                            if (taskErrors.employeeCode) setTaskErrors({ ...taskErrors, employeeCode: '' });
                          }}
                        />
                        {taskErrors.employeeCode && (
                          <div className="invalid-feedback d-block">{taskErrors.employeeCode}</div>
                        )}
                      </div>
                    )}

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold small">Department</label>
                      <select
                        className="form-select"
                        value={newTask.department}
                        onChange={(e) => setNewTask({ ...newTask, department: e.target.value })}
                      >
                        {departmentOptions.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold small">Priority</label>
                      <select
                        className="form-select"
                        value={newTask.priority}
                        onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
                      >
                        <option value="High">High Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="Low">Low Priority</option>
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold small">Due Date *</label>
                      <input
                        type="date"
                        className={`form-control ${taskErrors.dueDate ? 'is-invalid' : ''}`}
                        value={newTask.dueDate}
                        onChange={(e) => {
                          setNewTask({ ...newTask, dueDate: e.target.value });
                          if (taskErrors.dueDate) setTaskErrors({ ...taskErrors, dueDate: '' });
                        }}
                      />
                      {taskErrors.dueDate && <div className="invalid-feedback d-block">{taskErrors.dueDate}</div>}
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small">Instructions / Brief</label>
                      <textarea
                        rows={2}
                        className="form-control"
                        placeholder="Add instructions for the Team Leader or Assignee..."
                        value={newTask.notes}
                        onChange={(e) => setNewTask({ ...newTask, notes: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-3 px-4"
                    onClick={() => setIsNewTaskModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary rounded-3 px-4 fw-bold" disabled={isCreatingTask}>
                    {isCreatingTask ? <ButtonSpinner label="Assigning..." /> : 'Assign Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TASK PROGRESS UPDATES THREAD MODAL */}
      {liveThreadTask && (
        <div className="modal fade show d-block modal-backdrop-blur" style={{ zIndex: 1065 }} tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content worksync-modal rounded-4 border-0 shadow-lg" style={{ maxHeight: '88vh' }}>
              <div className="modal-header border-bottom px-3 py-2.5">
                <div>
                  <h6 className="modal-title fw-bold mb-0">{liveThreadTask.title}</h6>
                  <small className="text-secondary" style={{ fontSize: '11.5px' }}>
                    Assignee: <strong>{liveThreadTask.assignee.name}</strong>
                    {liveThreadTask.teamName ? ` • Team: ${liveThreadTask.teamName}` : ''}
                  </small>
                </div>
                <button type="button" className="btn-close shadow-none" onClick={() => setThreadTask(null)}></button>
              </div>

              <div className="modal-body p-3">
                <div className="d-flex flex-column gap-2 mb-2.5" style={{ maxHeight: 210, overflowY: 'auto' }}>
                  {liveThreadTask.updates.length === 0 ? (
                    <div className="text-center text-secondary small py-4">
                      No progress updates posted yet.
                    </div>
                  ) : (
                    liveThreadTask.updates.map((u, idx) => (
                      <div key={u._id || idx} className="p-3 rounded-3 bg-body-tertiary border">
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <span className="fw-bold small text-body">
                            {u.authorName}{' '}
                            <span className="badge bg-primary-subtle text-primary ms-1" style={{ fontSize: '10px' }}>
                              {u.authorRole === 'super_admin'
                                ? 'Super Admin'
                                : u.authorRole === 'branch_admin'
                                ? 'Branch Admin'
                                : 'Team / Staff'}
                            </span>
                          </span>
                          <span className="text-secondary" style={{ fontSize: '11px' }}>
                            {u.createdAt ? new Date(u.createdAt).toLocaleString('en-IN') : ''}
                          </span>
                        </div>
                        <div className="small text-body">{u.message}</div>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handlePostThreadUpdate} className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Post an Admin review note or instruction..."
                    value={threadMessage}
                    onChange={(e) => setThreadMessage(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary px-4 fw-semibold"
                    disabled={isPostingUpdate || !threadMessage.trim()}
                  >
                    {isPostingUpdate ? <ButtonSpinner label="Posting..." /> : 'Send'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDashboard;
